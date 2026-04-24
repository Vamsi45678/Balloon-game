import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  Text,
  Animated,
  TouchableOpacity,
} from "react-native";
import { Dimensions } from "react-native";

const windowWidth = Dimensions.get("window").width;
const windowHeight = Dimensions.get("window").height;

const App = () => {
  const [balloons, setBalloons] = useState([]);
  const [score, setScore] = useState(0);
  const [missedCount, setMissedCount] = useState(0);
  const [poppedCount, setPoppedCount] = useState(0);
  const [gameRunning, setGameRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(180);

  const [fadeInAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    Animated.timing(fadeInAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();
  }, []);

  // ⏱ Timer
  useEffect(() => {
    let timer;
    if (gameRunning) {
      timer = setInterval(() => {
        setTimeLeft((t) => {
          if (t === 0) {
            setGameRunning(false);
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [gameRunning]);

  // 🎈 Generate balloons
  useEffect(() => {
    let interval;
    if (gameRunning) {
      interval = setInterval(() => {
        if (balloons.length < 5) {
          setBalloons((prev) => [...prev, generateBalloon()]);
        }
      }, 800);
    }
    return () => clearInterval(interval);
  }, [gameRunning, balloons.length]);

  const generateBalloon = () => {
    return {
      id: Math.random().toString(),
      position: {
        x: Math.random() * (windowWidth - 100),
        y: windowHeight,
      },
      speed: Math.random() * 6 + 4,
    };
  };

  const handlePress = (id) => {
    setScore((s) => s + 2);
    setPoppedCount((c) => c + 1);
    setBalloons((prev) => prev.filter((b) => b.id !== id));
  };

  const moveBalloons = () => {
    setBalloons((prev) =>
      prev
        .map((b) => ({
          ...b,
          position: {
            x: b.position.x,
            y: b.position.y - b.speed,
          },
        }))
        .filter((b) => {
          if (b.position.y < -120) {
            setMissedCount((c) => c + 1);
            setScore((s) => Math.max(0, s - 1));
            return false;
          }
          return true;
        })
    );
  };

  useEffect(() => {
    if (gameRunning) {
      const interval = setInterval(moveBalloons, 20);
      return () => clearInterval(interval);
    }
  }, [gameRunning]);

  const startGame = () => {
    setScore(0);
    setMissedCount(0);
    setPoppedCount(0);
    setBalloons([]);
    setTimeLeft(30);
    setGameRunning(true);
  };

  return (
    <View style={styles.container}>
      {gameRunning ? (
        <>
          <Text style={styles.timer}>Time: {timeLeft}</Text>
          <Text style={styles.score}>Score: {score}</Text>
          <Text style={styles.missed}>Balloons Missed: {missedCount}</Text>
          <Text style={styles.popped}>Balloons Popped: {poppedCount}</Text>

          <View style={styles.balloonContainer}>
            {balloons.map((b) => (
              <TouchableOpacity
                key={b.id}
                onPress={() => handlePress(b.id)}
                style={{
                  position: "absolute",
                  top: b.position.y,
                  left: b.position.x,
                }}
              >
                <Text style={styles.balloonText}>🎈</Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      ) : timeLeft === 0 ? (
        <View>
          <Text style={styles.gameOverText}>Game Over</Text>
          <Text style={styles.scoreText}>Your Score: {score}</Text>

          <TouchableOpacity
            style={styles.playAgainButton}
            onPress={startGame}
          >
            <Text style={styles.playAgainButtonText}>Play Again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <Animated.Text style={[styles.title, { opacity: fadeInAnim }]}>
            Balloon Popper
          </Animated.Text>

          <TouchableOpacity style={styles.startButton} onPress={startGame}>
            <Text style={styles.startButtonText}>Start Game</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  title: {
    fontSize: 32,
    fontWeight: "bold",
    marginBottom: 20,
  },

  startButton: {
    backgroundColor: "blue",
    padding: 15,
    borderRadius: 10,
  },

  startButtonText: {
    color: "white",
    fontSize: 18,
  },

  timer: {
    position: "absolute",
    top: 60,
    left: 20,
    fontSize: 20,
    fontWeight: "bold",
  },

  score: {
    position: "absolute",
    top: 60,
    right: 40,
    fontSize: 22,
    fontWeight: "bold",
  },

  missed: {
    position: "absolute",
    top: 90,
    alignSelf: "center",
    fontSize: 20,
    fontWeight: "bold",
    color: "red",
  },

  popped: {
    position: "absolute",
    top: 120,
    alignSelf: "center",
    fontSize: 20,
    fontWeight: "bold",
    color: "green",
  },

  balloonContainer: {
    position: "absolute",
    width: "100%",
    height: "100%",
  },

  balloonText: {
    fontSize:45,
  },

  playAgainButton: {
    backgroundColor: "green",
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 10,
    marginTop: 20,
  },

  playAgainButtonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
  },

  scoreText: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#2ecc71",
    marginBottom: 0,
  },

  gameOverText: {
    fontSize: 24,
    fontWeight: "bold",
    color: "red",
    marginBottom: 10,
  },
});

export default App;