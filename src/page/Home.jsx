import { useState, useEffect } from "react";

function Home() {
  const [numPoints, setNumPoints] = useState(5);
  const [points, setPoints] = useState([]);
  const [currentStep, setCurrentStep] = useState(1);
  const [time, setTime] = useState(0.0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isWin, setIsWin] = useState(false);
  const [autoPlay, setAutoPlay] = useState(false);
  const [completedPoints, setCompletedPoints] = useState(new Set());
  const [hiddenPoints, setHiddenPoints] = useState(new Set());
  const [countdowns, setCountdowns] = useState({});
  const [stepStartTime, setStepStartTime] = useState(null);
  const [gameStarted, setGameStarted] = useState(false);

  const isSmallScreen = window.matchMedia("(max-width: 1550px)").matches;
  const generatePoints = (n) => {
    const newPoints = [];
    for (let i = 1; i <= n; i++) {
      newPoints.push({
        id: i,
        x: Math.random() * 80 + 5,
        y: Math.random() * 80 + 5,
      });
    }
    setPoints(newPoints);
    setCurrentStep(1);
    setTime(0.0);
    setIsGameOver(false);
    setIsWin(false);
    setCompletedPoints(new Set());
    setHiddenPoints(new Set());
    setCountdowns({});
    setStepStartTime(Date.now());
    setGameStarted(true);
    setAutoPlay(false);
  };

  const handlePlay = () => {
    generatePoints(numPoints);
  };

  useEffect(() => {
    if (gameStarted) {
      generatePoints(numPoints);
    }
  }, [numPoints]);

  useEffect(() => {
    let interval;
    if (gameStarted && !isGameOver) {
      interval = setInterval(() => {
        setTime((prev) => prev + 0.1);
      }, 100);
    }
    return () => clearInterval(interval);
  }, [gameStarted, isGameOver]);

  useEffect(() => {
    let interval;
    if (gameStarted && !isGameOver && stepStartTime) {
      interval = setInterval(() => {
        const elapsed = (Date.now() - stepStartTime) / 1000;

        setCountdowns((prev) => {
          const newCountdowns = { ...prev };

          if (!completedPoints.has(currentStep)) {
            const newVal = Math.max(0, 3.0 - elapsed).toFixed(1);
            if (newVal <= 0) {
              setIsGameOver(true);
              return prev;
            }
            newCountdowns[currentStep] = newVal;
          }

          completedPoints.forEach((id) => {
            if (newCountdowns[id] > 0) {
              const pointElapsed =
                (Date.now() - (prev[id + "_start"] || stepStartTime)) / 1000;
              const newVal = Math.max(0, 3.0 - pointElapsed).toFixed(1);
              newCountdowns[id] = newVal;
              if (newVal <= 1.0) {
                setHiddenPoints((prevHidden) => new Set([...prevHidden, id]));
                if (id === numPoints && completedPoints.size === numPoints) {
                  setTime((prev) => prev + (3.0 - pointElapsed));
                  setIsGameOver(true);
                  setIsWin(true);
                  createFireworks();
                }
              }
            }
          });

          return newCountdowns;
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [
    gameStarted,
    isGameOver,
    stepStartTime,
    currentStep,
    completedPoints,
    numPoints,
  ]);

  const handleClick = (id) => {
    if (isGameOver || completedPoints.has(id) || !gameStarted) return;

    if (id === currentStep) {
      setCompletedPoints((prev) => new Set([...prev, id]));
      setCountdowns((prev) => ({
        ...prev,
        [id]: 3.0,
        [id + "_start"]: Date.now(),
      }));
      setCurrentStep((prev) => prev + 1);
      setStepStartTime(Date.now());
    } else {
      setIsGameOver(true);
    }
  };

  useEffect(() => {
    let interval;
    if (autoPlay && !isGameOver && currentStep <= numPoints && gameStarted) {
      interval = setInterval(() => {
        handleClick(currentStep);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [autoPlay, currentStep, isGameOver, numPoints, gameStarted]);

  const handleRestart = () => {
    generatePoints(numPoints);
  };

  const sortedPoints = [...points].sort((a, b) => b.id - a.id);

  // Hàm tạo hiệu ứng pháo hoa
  const createFireworks = () => {
    const fireworks = document.createElement("div");
    fireworks.className = "fireworks";
    document.body.appendChild(fireworks);

    const createParticle = (x, y) => {
      const particle = document.createElement("div");
      particle.className = "particle";
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 5 + 2;
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed;
      const color = `hsl(${Math.random() * 360}, 100%, 50%)`;
      particle.style.left = `${x}px`;
      particle.style.top = `${y}px`;
      particle.style.background = color;
      fireworks.appendChild(particle);

      const animate = () => {
        let opacity = 1;
        const duration = 1000 + Math.random() * 1000;
        const start = performance.now();

        function update(time) {
          const progress = (time - start) / duration;
          if (progress >= 1) {
            particle.remove();
            return;
          }
          opacity = 1 - progress;
          particle.style.left = `${x + vx * progress * 100}px`;
          particle.style.top = `${
            y + vy * progress * 100 - progress * progress * 200
          }px`;
          particle.style.opacity = opacity;
          requestAnimationFrame(update);
        }
        requestAnimationFrame(update);
      };
      animate();
    };

    for (let i = 0; i < 100; i++) {
      const x = Math.random() * window.innerWidth;
      const y = Math.random() * window.innerHeight * 0.5;
      createParticle(x, y);
    }

    setTimeout(() => {
      fireworks.remove();
    }, 3000);
  };

  return (
    <div className="flex flex-col items-center justify-center h-[95%] bg-gray-100">
      <h1 className="text-3xl font-bold mb-4">Game Point Sequence</h1>

      <div className="mb-4">
        <label>Số Point: </label>
        <input
          type="number"
          value={numPoints}
          onChange={(e) =>
            setNumPoints(Math.max(1, parseInt(e.target.value) || 1))
          }
          className="border p-1"
        />
      </div>

      <div className="mb-4">
        {gameStarted && <p>Time: {time.toFixed(1)}s</p>}
        {isWin && <p className="text-green-500">ALL CLEARED</p>}
        {isGameOver && !isWin && <p className="text-red-500">Game Over!</p>}
      </div>

      <div className="mb-4">
        {!gameStarted ? (
          <button
            onClick={handlePlay}
            className="bg-blue-500 text-white px-4 py-2"
          >
            Play
          </button>
        ) : (
          <>
            <button
              onClick={handleRestart}
              className="bg-green-500 text-white px-4 py-2 mr-2"
            >
              Restart
            </button>
            {!(isGameOver && completedPoints.size === numPoints) && (
              <button
                onClick={() => setAutoPlay(!autoPlay)}
                className={`${
                  autoPlay ? "bg-red-500" : "bg-blue-500"
                } text-white px-4 py-2`}
              >
                Auto Play {autoPlay ? "OFF" : "ON"}
              </button>
            )}
          </>
        )}
      </div>

      <div className="relative w-[600px] h-[600px] bg-white border border-black overflow-auto mb-6">
        <style>{`
          .fade-out {
            transition: opacity 0.1s linear;
          }
          .fireworks {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: 10000;
          }
          .particle {
            position: absolute;
            width: 5px;
            height: 5px;
            border-radius: 50%;
          }
        `}</style>
        {gameStarted &&
          sortedPoints.map((point) => {
            if (hiddenPoints.has(point.id)) return null;
            const opacity = completedPoints.has(point.id)
              ? countdowns[point.id] > 1.0
                ? (countdowns[point.id] - 1.0) / 2.0
                : 0
              : 1;
            return (
              <div
                key={point.id}
                onClick={() => !autoPlay && handleClick(point.id)}
                className={`absolute w-14 h-14 rounded-full flex items-center justify-center cursor-pointer fade-out border-2 border-gray-300
                  ${
                    completedPoints.has(point.id)
                      ? "bg-green-500"
                      : "bg-blue-500"
                  }
                `}
                style={{
                  left: `${point.x}%`,
                  top: `${point.y}%`,
                  zIndex: 10000 - point.id,
                  opacity: opacity,
                }}
              >
                <div className="flex flex-col items-center justify-center">
                  {completedPoints.has(point.id) &&
                  countdowns[point.id] !== undefined ? (
                    <>
                      <span className="text-2xl font-bold">{point.id}</span>
                      <span className="text-xs font-bold">
                        {countdowns[point.id] ?? "0.0"}
                      </span>
                    </>
                  ) : (
                    <span className="text-2xl font-bold">{point.id}</span>
                  )}
                </div>
              </div>
            );
          })}
      </div>
      <p
        style={{
          display:
            currentStep === numPoints + 1 || !autoPlay ? "none" : "block",
          position: "fixed",
          bottom: isSmallScreen ? "70px" : "80px",
          left: "50%",
        }}
      >
        Next: {currentStep}
      </p>
    </div>
  );
}

export default Home;
