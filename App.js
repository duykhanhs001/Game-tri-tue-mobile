import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  ScrollView,
  Vibration,
  StatusBar,
  Modal,
} from 'react-native';

const { width } = Dimensions.get('window');
const CARD_SIZE = (width - 60) / 6;

const EMOJIS = ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', 
                '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔',
                '🐧', '🐦', '🐤', '🦆'];

const ENCOURAGEMENTS = [
  'Bạn giỏi quá! 🌟',
  'Tuyệt vời! 🎉',
  'Xuất sắc! ⭐',
  'Thật đỉnh! 🔥',
  'Quá tài! 💯',
  'Siêu đẳng! 🏆'
];

export default function App() {
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const [isChecking, setIsChecking] = useState(false);
  const [gameComplete, setGameComplete] = useState(false);
  const [consecutiveMatches, setConsecutiveMatches] = useState(0);
  const [encouragement, setEncouragement] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);

  useEffect(() => {
    initGame();
  }, []);

  useEffect(() => {
    if (matched.length === cards.length && cards.length > 0) {
      setGameComplete(true);
      if (soundEnabled) {
        Vibration.vibrate([0, 200, 100, 200, 100, 300]);
      }
    }
  }, [matched, cards]);

  const initGame = () => {
    const selectedEmojis = EMOJIS.slice(0, 18);
    const gameCards = [...selectedEmojis, ...selectedEmojis]
      .sort(() => Math.random() - 0.5)
      .map((emoji, index) => ({
        id: index,
        emoji,
      }));
    
    setCards(gameCards);
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setGameComplete(false);
    setIsChecking(false);
    setConsecutiveMatches(0);
    setEncouragement('');
  };

  const playSound = (type) => {
    if (!soundEnabled) return;
    
    if (type === 'correct') {
      Vibration.vibrate(100);
    } else if (type === 'wrong') {
      Vibration.vibrate([0, 50, 50, 50]);
    } else {
      Vibration.vibrate(20);
    }
  };

  const showEncouragementMessage = () => {
    const message = ENCOURAGEMENTS[Math.floor(Math.random() * ENCOURAGEMENTS.length)];
    setEncouragement(message);
    
    setTimeout(() => {
      setEncouragement('');
    }, 2000);
  };

  const handleCardPress = (index) => {
    if (isChecking || flipped.includes(index) || matched.includes(index) || flipped.length >= 2) {
      return;
    }

    playSound('click');
    const newFlipped = [...flipped, index];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      setIsChecking(true);
      setMoves(moves + 1);

      const [first, second] = newFlipped;
      if (cards[first].emoji === cards[second].emoji) {
        playSound('correct');
        const newConsecutive = consecutiveMatches + 1;
        setConsecutiveMatches(newConsecutive);
        
        if (newConsecutive >= 2) {
          showEncouragementMessage();
        }

        setTimeout(() => {
          setMatched([...matched, first, second]);
          setFlipped([]);
          setIsChecking(false);
        }, 600);
      } else {
        playSound('wrong');
        setConsecutiveMatches(0);
        setTimeout(() => {
          setFlipped([]);
          setIsChecking(false);
        }, 1000);
      }
    }
  };

  const Card = ({ card, index }) => {
    const isFlipped = flipped.includes(index) || matched.includes(index);
    const isMatched = matched.includes(index);

    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => handleCardPress(index)}
        disabled={isFlipped || isChecking}
        style={[
          styles.card,
          isFlipped && styles.cardFlipped,
          isMatched && styles.cardMatched,
        ]}
      >
        <Text style={styles.cardText}>
          {isFlipped ? card.emoji : '?'}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#10b981" />
      
      {encouragement !== '' && (
        <View style={styles.encouragementContainer}>
          <Text style={styles.encouragementText}>{encouragement}</Text>
        </View>
      )}

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>🎮 Game Trí Nhớ</Text>
          <Text style={styles.subtitle}>Lật thẻ và tìm các cặp giống nhau!</Text>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{moves}</Text>
            <Text style={styles.statLabel}>Số lượt</Text>
          </View>
          <View style={[styles.statBox, styles.statBoxMiddle]}>
            <Text style={styles.statValue}>{matched.length / 2}</Text>
            <Text style={styles.statLabel}>/ {cards.length / 2} Cặp</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{consecutiveMatches}</Text>
            <Text style={styles.statLabel}>Liên tiếp</Text>
          </View>
        </View>

        <View style={styles.controlsContainer}>
          <TouchableOpacity
            style={styles.soundButton}
            onPress={() => setSoundEnabled(!soundEnabled)}
            activeOpacity={0.7}
          >
            <Text style={styles.buttonEmoji}>
              {soundEnabled ? '🔊' : '🔇'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.resetButton}
            onPress={initGame}
            activeOpacity={0.7}
          >
            <Text style={styles.buttonText}>🔄 Chơi lại</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.boardContainer}>
          <View style={styles.board}>
            {cards.map((card, index) => (
              <Card key={card.id} card={card} index={index} />
            ))}
          </View>
        </View>

        <View style={styles.instructionsContainer}>
          <Text style={styles.instructionsText}>
            <Text style={styles.instructionsBold}>💡 Cách chơi: </Text>
            Nhấn vào thẻ để lật. Tìm 2 thẻ giống nhau để ghép cặp. 
            Ghép đúng 2 cặp liên tiếp để nhận lời khen!
          </Text>
        </View>
      </ScrollView>

      <Modal
        visible={gameComplete}
        transparent={true}
        animationType="fade"
      >
        <View style={styles.modal}>
          <View style={styles.modalContent}>
            <Text style={styles.modalEmoji}>🎉</Text>
            <Text style={styles.modalTitle}>Chúc mừng!</Text>
            <Text style={styles.modalText}>
              Bạn đã hoàn thành trong{'\n'}
              <Text style={styles.modalHighlight}>{moves}</Text> lượt!
            </Text>
            <Text style={styles.modalSubtext}>
              🔥 Chuỗi ghép liên tiếp tối đa: {consecutiveMatches} cặp
            </Text>
            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => {
                setGameComplete(false);
                initGame();
              }}
              activeOpacity={0.8}
            >
              <Text style={styles.modalButtonText}>Chơi lại</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#10b981',
  },
  scrollContent: {
    padding: 20,
    paddingTop: 40,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: '#d1fae5',
    fontWeight: '500',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 18,
    marginBottom: 18,
  },
  statBox: {
    alignItems: 'center',
    flex: 1,
  },
  statBoxMiddle: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#e5e7eb',
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#10b981',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
    fontWeight: '500',
  },
  controlsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  soundButton: {
    backgroundColor: '#8b5cf6',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonEmoji: {
    fontSize: 24,
  },
  resetButton: {
    backgroundColor: '#059669',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 15,
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: 'bold',
  },
  boardContainer: {
    marginBottom: 20,
  },
  board: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    backgroundColor: '#d1fae5',
    borderRadius: 25,
    padding: 12,
  },
  card: {
    width: CARD_SIZE,
    height: CARD_SIZE,
    backgroundColor: '#10b981',
    borderRadius: 12,
    margin: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardFlipped: {
    backgroundColor: '#fbbf24',
  },
  cardMatched: {
    backgroundColor: '#fbbf24',
    opacity: 0.8,
    borderWidth: 3,
    borderColor: '#10b981',
  },
  cardText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  instructionsContainer: {
    backgroundColor: '#fef3c7',
    borderRadius: 18,
    padding: 18,
    borderWidth: 2,
    borderColor: '#fbbf24',
  },
  instructionsText: {
    fontSize: 14,
    color: '#374151',
    textAlign: 'center',
    lineHeight: 20,
  },
  instructionsBold: {
    fontWeight: 'bold',
    color: '#1f2937',
  },
  encouragementContainer: {
    position: 'absolute',
    top: 100,
    left: 20,
    right: 20,
    zIndex: 1000,
    alignItems: 'center',
  },
  encouragementText: {
    backgroundColor: '#fbbf24',
    color: '#ffffff',
    fontSize: 26,
    fontWeight: 'bold',
    paddingHorizontal: 35,
    paddingVertical: 18,
    borderRadius: 50,
  },
  modal: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 30,
    padding: 35,
    alignItems: 'center',
    width: width * 0.88,
    maxWidth: 400,
  },
  modalEmoji: {
    fontSize: 70,
    marginBottom: 18,
  },
  modalTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#10b981',
    marginBottom: 15,
  },
  modalText: {
    fontSize: 19,
    color: '#374151',
    marginBottom: 12,
    textAlign: 'center',
    lineHeight: 26,
  },
  modalHighlight: {
    fontWeight: 'bold',
    color: '#10b981',
    fontSize: 22,
  },
  modalSubtext: {
    fontSize: 17,
    color: '#f97316',
    fontWeight: '600',
    marginBottom: 28,
    textAlign: 'center',
  },
  modalButton: {
    backgroundColor: '#10b981',
    paddingHorizontal: 45,
    paddingVertical: 16,
    borderRadius: 18,
    width: '100%',
  },
  modalButtonText: {
    color: '#ffffff',
    fontSize: 19,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});