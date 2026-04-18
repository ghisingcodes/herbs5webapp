"use client";
import { useEffect, useState } from "react";
import { db } from "../../../lib/firebase";
import { collection, getDocs, query, where, addDoc, orderBy, limit } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../../../lib/firebase";
import Head from "next/head";

type Product = {
  id: string;
  product: string;
  size: string;
  branch: string;
  quantity: string;
  soldout: string;
  urls: string[];
  createdAt?: any;
};

type GameScore = {
  id: string;
  score: number;
  correctCount: number;
  wrongCount: number;
  accuracy: number;
  playerName: string;
  playerNickname: string;
  timestamp: any;
};

export default function HerbGame() {
  const [products, setProducts] = useState<Product[]>([]);
  const [currentProduct, setCurrentProduct] = useState<Product | null>(null);
  const [answerOptions, setAnswerOptions] = useState<string[]>([]);
  const [correctAnswer, setCorrectAnswer] = useState<string>("");
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [totalQuestions] = useState(20);
  const [usedProducts, setUsedProducts] = useState<Set<string>>(new Set());
  const [gameStarted, setGameStarted] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [loading, setLoading] = useState(true);
  const [modalImg, setModalImg] = useState<string | null>(null);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [scores, setScores] = useState<GameScore[]>([]);
  const [showScores, setShowScores] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [userName, setUserName] = useState<string>("");
  const [userNickname, setUserNickname] = useState<string>("");
  const [timeLeft, setTimeLeft] = useState(180); // 3 minutes in seconds
  const [timerActive, setTimerActive] = useState(false);
  const [scoreSaved, setScoreSaved] = useState(false);

  // Fetch all products on component mount
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const productsRef = collection(db, "Sangfum");
        const q = query(productsRef, where("soldout", "!=", "true"));
        const querySnapshot = await getDocs(q);
        const productsData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Product[];
        
        setProducts(productsData);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching products:", error);
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Set up user authentication
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUser(user);
        try {
          // Fetch user data from Users collection
          const usersRef = collection(db, "Users");
          const q = query(usersRef, where("email", "==", user.email));
          const querySnapshot = await getDocs(q);
          
          if (!querySnapshot.empty) {
            const userData = querySnapshot.docs[0].data();
            setUserName(userData.name || "");
            setUserNickname(userData.nickname || userData.name || "게이머");
          } else {
            setUserName("게이머");
            setUserNickname("게이머");
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
          setUserName("게이머");
          setUserNickname("게이머");
        }
      } else {
        setUser(null);
        setUserName("게스트");
        setUserNickname("게스트");
      }
    });

    return () => unsubscribe();
  }, []);

  // Fetch top scores on component mount
  useEffect(() => {
    fetchScores();
  }, []);

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    
    if (timerActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(timeLeft => {
          if (timeLeft <= 1) {
            setTimerActive(false);
            setGameCompleted(true);
            if (!scoreSaved) {
              setScoreSaved(true);
              saveScore(); // Save score when time runs out
            }
            return 0;
          }
          return timeLeft - 1;
        });
      }, 1000);
    } else if (timeLeft === 0) {
      setTimerActive(false);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerActive, timeLeft, scoreSaved]);

  // Generate random product and answer options
  const generateNewQuestion = () => {
    if (products.length === 0) return;

    // Get all unique product names
    const allProductNames = [...new Set(products.map(p => p.product))];
    
    // Filter out already used products
    const availableProducts = products.filter(p => !usedProducts.has(p.id));
    
    // If we've used all products, reset the used products set
    if (availableProducts.length === 0) {
      setUsedProducts(new Set());
      const randomIndex = Math.floor(Math.random() * products.length);
      const selectedProduct = products[randomIndex];
      setUsedProducts(new Set([selectedProduct.id]));
      generateQuestionWithProduct(selectedProduct, allProductNames);
      return;
    }
    
    // Select a random product from available ones
    const randomIndex = Math.floor(Math.random() * availableProducts.length);
    const selectedProduct = availableProducts[randomIndex];
    
    // Add to used products
    setUsedProducts(prev => new Set([...prev, selectedProduct.id]));
    
    generateQuestionWithProduct(selectedProduct, allProductNames);
  };

  const generateQuestionWithProduct = (selectedProduct: Product, allProductNames: string[]) => {
    // Generate 3 answer options (1 correct + 2 random)
    const correctName = selectedProduct.product;
    const wrongOptions = allProductNames
      .filter(name => name !== correctName)
      .sort(() => 0.5 - Math.random())
      .slice(0, 2);
    
    const options = [correctName, ...wrongOptions].sort(() => 0.5 - Math.random());
    
    setCurrentProduct(selectedProduct);
    setAnswerOptions(options);
    setCorrectAnswer(correctName);
    setSelectedAnswer(null);
    setShowResult(false);
  };

  // Start the game
  const startGame = () => {
    setGameStarted(true);
    setScore(0);
    setCorrectCount(0);
    setWrongCount(0);
    setCurrentQuestion(0);
    setUsedProducts(new Set());
    setGameCompleted(false);
    setTimeLeft(180); // Reset timer to 3 minutes
    setTimerActive(true); // Start the timer
    setScoreSaved(false); // Reset score saved flag
    generateNewQuestion();
  };

  // Handle answer selection
  const handleAnswerSelect = (answer: string) => {
    if (showResult) return;
    
    setSelectedAnswer(answer);
    const correct = answer === correctAnswer;
    setIsCorrect(correct);
    setShowResult(true);
    
    if (correct) {
      setScore(prev => prev + 1);
      setCorrectCount(prev => prev + 1);
    } else {
      setWrongCount(prev => prev + 1);
    }
  };

  // Next question
  const nextQuestion = () => {
    const nextQuestionNumber = currentQuestion + 1;
    setCurrentQuestion(nextQuestionNumber);
    
    if (nextQuestionNumber >= totalQuestions) {
      setGameCompleted(true);
      setTimerActive(false); // Stop timer when all questions are answered
      if (!scoreSaved) {
        setScoreSaved(true);
        saveScore(); // Save score when game is completed
      }
    } else {
      generateNewQuestion();
    }
  };

  // Save score to HerbGame collection
  const saveScore = async () => {
    try {
      const accuracy = Math.round((correctCount / totalQuestions) * 100);
      
      await addDoc(collection(db, "HerbGame"), {
        score: score,
        correctCount: correctCount,
        wrongCount: wrongCount,
        accuracy: accuracy,
        playerName: userName,
        playerNickname: userNickname,
        timestamp: new Date(),
        userId: user?.uid || "anonymous"
      });
      
      console.log("Score saved successfully");
    } catch (error) {
      console.error("Error saving score:", error);
    }
  };

  // Fetch top scores
  const fetchScores = async () => {
    try {
      const scoresRef = collection(db, "HerbGame");
      const q = query(scoresRef, orderBy("score", "desc"), limit(10));
      const querySnapshot = await getDocs(q);
      
      const scoresData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as GameScore[];
      
      setScores(scoresData);
    } catch (error) {
      console.error("Error fetching scores:", error);
    }
  };

  // Reset game
  const resetGame = () => {
    setGameStarted(false);
    setScore(0);
    setCorrectCount(0);
    setWrongCount(0);
    setCurrentQuestion(0);
    setUsedProducts(new Set());
    setGameCompleted(false);
    setCurrentProduct(null);
    setAnswerOptions([]);
    setCorrectAnswer("");
    setSelectedAnswer(null);
    setShowResult(false);
    setShowScores(false);
    setTimeLeft(180); // Reset timer
    setTimerActive(false); // Stop timer
    setScoreSaved(false); // Reset score saved flag
  };

  // Show scores
  const showScoresList = async () => {
    await fetchScores();
    setShowScores(true);
  };

  // Format date function
  const formatDate = (date: any) => {
    if (!date) return '';
    const d = date.toDate ? date.toDate() : new Date(date);
    return d.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Format time display
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">게임을 준비하는 중...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Head>
        {/* Primary SEO */}
        <title>허브게임 | 무료 허브 이름 맞히기 게임 - 허브다섯메</title>
        <meta name="description" content="무료 허브게임! 3분 안에 20문제를 풀며 허브 이름을 맞혀보세요. 허브 사진을 보고 정확한 이름을 선택하는 재미있는 교육 게임입니다. 순위표와 함께 경쟁해보세요!" />
        <meta name="keywords" content="허브게임, 허브 이름 맞히기, 허브 퀴즈, 허브 교육 게임, 허브 학습, 허브 식물, 허브다섯메, 무료 게임, 교육 게임, 식물 게임, 허브 퍼즐, 허브 테스트, 허브 지식, 허브 인식, 허브 식별" />
        <meta name="author" content="허브다섯메" />
        <meta name="robots" content="index, follow" />
        <meta name="language" content="ko" />
        <meta name="revisit-after" content="7 days" />
        
        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.herbfive.com/herb-game/" />
        <meta property="og:title" content="허브게임 | 무료 허브 이름 맞히기 게임 - 허브다섯메" />
        <meta property="og:description" content="무료 허브게임! 3분 안에 20문제를 풀며 허브 이름을 맞혀보세요. 허브 사진을 보고 정확한 이름을 선택하는 재미있는 교육 게임입니다." />
        <meta property="og:image" content="https://herb5-web.vercel.app/h5.png" />
        <meta property="og:site_name" content="허브다섯메" />
        <meta property="og:locale" content="ko_KR" />
        
        {/* Twitter */}
        <meta property="twitter:card" content="summary_large_image" />
        <meta property="twitter:url" content="https://www.herbfive.com/herb-game/" />
        <meta property="twitter:title" content="허브게임 | 무료 허브 이름 맞히기 게임 - 허브다섯메" />
        <meta property="twitter:description" content="무료 허브게임! 3분 안에 20문제를 풀며 허브 이름을 맞혀보세요. 허브 사진을 보고 정확한 이름을 선택하는 재미있는 교육 게임입니다." />
        <meta property="twitter:image" content="https://herb5-web.vercel.app/h5.png" />
        
        {/* Additional SEO */}
        <meta name="theme-color" content="#10b981" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="허브게임" />
        
        {/* Canonical URL */}
        <link rel="canonical" href="https://www.herbfive.com/herb-game/" />
        
        {/* Structured Data for Game */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              "name": "허브게임",
              "alternateName": "허브 이름 맞히기 게임",
              "description": "무료 허브게임! 3분 안에 20문제를 풀며 허브 이름을 맞혀보세요. 허브 사진을 보고 정확한 이름을 선택하는 재미있는 교육 게임입니다.",
              "url": "https://www.herbfive.com/herb-game/",
              "applicationCategory": "EducationalGame",
              "operatingSystem": "Web Browser",
              "offers": {
                "@type": "Offer",
                "price": "0",
                "priceCurrency": "KRW"
              },
              "publisher": {
                "@type": "Organization",
                "name": "허브다섯메",
                "url": "https://www.herbfive.com"
              },
              "inLanguage": "ko",
              "isAccessibleForFree": true,
              "browserRequirements": "Requires JavaScript. Requires HTML5.",
              "screenshot": "https://herb5-web.vercel.app/h5.png",
              "gameItem": {
                "@type": "Thing",
                "name": "허브 식물",
                "description": "다양한 허브 식물의 이름을 맞히는 교육 게임"
              },
              "educationalUse": "교육용 게임",
              "learningResourceType": "게임",
              "educationalLevel": "일반인",
              "typicalAgeRange": "전체 연령"
            })
          }}
        />
        
        {/* Additional Korean SEO Keywords */}
        <meta name="subject" content="허브게임, 허브 교육, 식물 학습" />
        <meta name="classification" content="교육 게임" />
        <meta name="category" content="게임" />
        <meta name="coverage" content="전세계" />
        <meta name="distribution" content="global" />
        <meta name="rating" content="general" />
        <meta name="target" content="all" />
        
        {/* Naver-specific meta tags */}
        <meta name="naver-site-verification" content="허브게임" />
        <meta name="naver" content="허브게임, 허브 교육 게임, 무료 게임" />
        
        {/* Additional search engine optimization */}
        <meta name="google-site-verification" content="허브게임" />
        <meta name="msvalidate.01" content="허브게임" />
        
        {/* Mobile optimization */}
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
        <meta name="format-detection" content="telephone=no" />
        
        {/* Game-specific meta tags */}
        <meta name="game:category" content="교육" />
        <meta name="game:genre" content="퍼즐, 퀴즈" />
        <meta name="game:platform" content="웹 브라우저" />
        <meta name="game:price" content="무료" />
        <meta name="game:rating" content="전체 이용가" />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100">
        {/* Header */}
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-6xl mx-auto px-3 py-3 sm:px-4 sm:py-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <div className="flex items-center space-x-2 sm:space-x-4">
                <a
                  href="/"
                  className="inline-flex items-center px-2 py-1.5 sm:px-4 sm:py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-xs sm:text-base"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                  </svg>
                  <span className="hidden xs:inline">홈으로</span>
                  <span className="xs:hidden">홈</span>
                </a>
                <div>
                  <h1 className="text-lg sm:text-3xl font-bold text-green-800">🌿 허브게임</h1>
                  <p className="text-gray-600 text-xs sm:text-base">허브 이름을 맞혀보세요!</p>
                </div>
              </div>
              {gameStarted && !gameCompleted && (
                <div className="flex justify-between items-center w-full sm:w-auto sm:block sm:text-right">
                  <div className="flex flex-col sm:block">
                    <div className="text-sm sm:text-lg font-bold text-green-600">점수: {score}</div>
                    <div className="text-xs text-gray-500">
                      {currentQuestion + 1} / {totalQuestions}
                    </div>
                  </div>
                  <div className="text-xs text-gray-600 sm:mb-2">
                    정답: {correctCount} | 오답: {wrongCount}
                  </div>
                  <div className={`text-sm sm:text-base font-bold mb-2 ${timeLeft <= 30 ? 'text-red-600' : timeLeft <= 60 ? 'text-orange-600' : 'text-blue-600'}`}>
                    ⏰ {formatTime(timeLeft)}
                  </div>
                  <button
                    onClick={resetGame}
                    className="px-2 py-1.5 sm:px-4 sm:py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors text-xs sm:text-sm"
                  >
                    게임 종료
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-2 sm:px-4 py-4 sm:py-8">
          {!gameStarted ? (
            // Game Start Screen
            <div className="text-center">
              <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-8 max-w-2xl mx-auto">
                <div className="text-4xl sm:text-6xl mb-4 sm:mb-6">🌿</div>
                <h2 className="text-xl sm:text-3xl font-bold text-gray-800 mb-3 sm:mb-4">허브 이름 맞히기 게임</h2>
                <p className="text-gray-600 mb-6 sm:mb-8 text-sm sm:text-lg">
                  허브 사진을 보고<br />
                  정확한 허브 이름을 선택해보세요!<br />
                  <span className="text-green-600 font-semibold">총 20문제</span>를 <span className="text-blue-600 font-semibold">3분</span> 안에 풀어보세요!
                </p>
                <div className="space-y-3 sm:space-y-4 text-left max-w-md mx-auto">
                  <div className="flex items-center space-x-2 sm:space-x-3">
                    <div className="w-5 h-5 sm:w-6 sm:h-6 bg-green-500 rounded-full flex items-center justify-center text-white text-xs sm:text-sm">1</div>
                    <span className="text-sm sm:text-base">허브 사진이 나타납니다</span>
                  </div>
                  <div className="flex items-center space-x-2 sm:space-x-3">
                    <div className="w-5 h-5 sm:w-6 sm:h-6 bg-green-500 rounded-full flex items-center justify-center text-white text-xs sm:text-sm">2</div>
                    <span className="text-sm sm:text-base">3개의 선택지 중 정답을 고르세요</span>
                  </div>
                  <div className="flex items-center space-x-2 sm:space-x-3">
                    <div className="w-5 h-5 sm:w-6 sm:h-6 bg-green-500 rounded-full flex items-center justify-center text-white text-xs sm:text-sm">3</div>
                    <span className="text-sm sm:text-base">맞히면 점수를 얻습니다!</span>
                  </div>
                </div>
                <button
                  onClick={startGame}
                  className="mt-6 sm:mt-8 w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-4 bg-green-600 text-white text-lg sm:text-xl font-bold rounded-xl hover:bg-green-700 transition-colors shadow-lg"
                >
                  게임 시작하기
                </button>
              </div>
              
              {/* Top Scores Section */}
              <div className="mt-8">
                <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6">
                  <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 text-center">🏆 순위표</h3>
                  
                  {scores.length === 0 ? (
                    <div className="text-center py-6">
                      <div className="text-3xl mb-3">🎮</div>
                      <p className="text-gray-600 text-sm sm:text-base">아직 기록이 없습니다.</p>
                      <p className="text-xs text-gray-500 mt-1">첫 번째 기록을 만들어보세요!</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {scores.slice(0, 5).map((score, index) => (
                        <div
                          key={score.id}
                          className={`flex items-center justify-between p-2 sm:p-3 rounded-lg border ${
                            index === 0 ? 'bg-yellow-50 border-yellow-200' :
                            index === 1 ? 'bg-gray-50 border-gray-200' :
                            index === 2 ? 'bg-orange-50 border-orange-200' :
                            'bg-gray-50 border-gray-100'
                          }`}
                        >
                          <div className="flex items-center space-x-2 sm:space-x-3">
                            <div className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-white font-bold text-xs sm:text-sm ${
                              index === 0 ? 'bg-yellow-500' :
                              index === 1 ? 'bg-gray-500' :
                              index === 2 ? 'bg-orange-500' :
                              'bg-gray-400'
                            }`}>
                              {index + 1}
                            </div>
                            <div>
                              <div className="font-semibold text-gray-800 text-sm sm:text-base">
                                {score.playerNickname}
                              </div>
                              <div className="text-xs text-gray-500">
                                {score.timestamp && formatDate(score.timestamp)}
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm sm:text-base font-bold text-gray-800">
                              {score.score}점
                            </div>
                            <div className="text-xs text-gray-500">
                              {score.accuracy}%
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {scores.length > 5 && (
                    <div className="mt-4 text-center">
                      <button
                        onClick={showScoresList}
                        className="text-sm text-blue-600 hover:text-blue-800 hover:underline"
                      >
                        전체 순위 보기 ({scores.length}명)
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : gameCompleted ? (
            // Game Completion Screen
            <div className="text-center">
              <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-8 max-w-2xl mx-auto">
                <div className="text-4xl sm:text-6xl mb-4 sm:mb-6">
                  {timeLeft === 0 ? '⏰' : '🎉'}
                </div>
                <h2 className="text-xl sm:text-3xl font-bold text-gray-800 mb-3 sm:mb-4">
                  {timeLeft === 0 ? '시간 종료!' : '게임 완료!'}
                </h2>
                <div className="bg-green-50 rounded-xl p-4 sm:p-6 mb-4 sm:mb-6">
                  <div className="text-3xl sm:text-4xl font-bold text-green-600 mb-2">{score}점</div>
                  <div className="text-gray-600 mb-3 sm:mb-4 text-sm sm:text-base">
                    정답: <span className="font-bold text-green-600">{correctCount}개</span> | 
                    오답: <span className="font-bold text-red-600">{wrongCount}개</span>
                  </div>
                  <div className="text-base sm:text-lg text-gray-700">
                    정답률: <span className="font-bold text-green-600">{Math.round((correctCount / totalQuestions) * 100)}%</span>
                  </div>
                </div>
                <div className="space-y-2 sm:space-y-3">
                  <button
                    onClick={startGame}
                    className="w-full px-6 sm:px-8 py-3 sm:py-4 bg-green-600 text-white text-lg sm:text-xl font-bold rounded-xl hover:bg-green-700 transition-colors shadow-lg"
                  >
                    다시 게임하기
                  </button>
                  <button
                    onClick={showScoresList}
                    className="w-full px-6 sm:px-8 py-3 sm:py-4 bg-blue-600 text-white text-lg sm:text-xl font-bold rounded-xl hover:bg-blue-700 transition-colors shadow-lg"
                  >
                    순위 보기
                  </button>
                  <button
                    onClick={resetGame}
                    className="w-full px-6 sm:px-8 py-3 sm:py-4 bg-gray-500 text-white text-lg sm:text-xl font-bold rounded-xl hover:bg-gray-600 transition-colors shadow-lg"
                  >
                    홈으로 돌아가기
                  </button>
                </div>
              </div>
            </div>
          ) : (
            // Game Screen
            <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg overflow-hidden">
              {currentProduct && (
                <>
                  {/* Image Section */}
                  <div className="relative bg-gray-100 p-2 sm:p-8">
                    <div className="max-w-2xl mx-auto">
                      <img
                        src={currentProduct.urls?.[0] || '/h5.png'}
                        alt="허브 이미지"
                        className="w-full h-64 sm:h-96 object-cover rounded-lg shadow-md cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => setModalImg(currentProduct.urls?.[0] || '/h5.png')}
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = '/h5.png';
                        }}
                      />
                      <p className="text-center text-xs sm:text-sm text-gray-500 mt-1 sm:mt-2">이미지를 클릭하면 크게 볼 수 있습니다</p>
                    </div>
                  </div>

                  {/* Question Section */}
                  <div className="p-3 sm:p-8">
                    <h3 className="text-lg sm:text-2xl font-bold text-center text-gray-800 mb-4 sm:mb-8">
                      이 허브의 이름은 무엇일까요?
                    </h3>

                    {/* Answer Options */}
                    <div className="space-y-2 sm:grid sm:grid-cols-3 sm:gap-4 sm:space-y-0 max-w-4xl mx-auto">
                      {answerOptions.map((option, index) => {
                        let buttonClass = "w-full p-3 sm:p-4 text-sm sm:text-lg font-medium rounded-lg sm:rounded-xl border-2 transition-all duration-200 ";
                        
                        if (showResult) {
                          if (option === correctAnswer) {
                            buttonClass += "bg-green-100 border-green-500 text-green-800";
                          } else if (option === selectedAnswer && option !== correctAnswer) {
                            buttonClass += "bg-red-100 border-red-500 text-red-800";
                          } else {
                            buttonClass += "bg-gray-100 border-gray-300 text-gray-600";
                          }
                        } else {
                          buttonClass += "bg-white border-gray-300 text-gray-700 hover:border-green-400 hover:bg-green-50";
                        }

                        return (
                          <button
                            key={index}
                            onClick={() => handleAnswerSelect(option)}
                            className={buttonClass}
                            disabled={showResult}
                          >
                            <span className="block truncate">{option}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Result Message */}
                    {showResult && (
                      <div className="mt-4 sm:mt-8 text-center">
                        <div className={`text-lg sm:text-2xl font-bold mb-3 sm:mb-4 ${isCorrect ? 'text-green-600' : 'text-red-600'}`}>
                          {isCorrect ? '🎉 정답입니다!' : '❌ 틀렸습니다!'}
                        </div>
                        <p className="text-gray-600 mb-4 sm:mb-6 text-xs sm:text-base">
                          정답은 <span className="font-bold text-green-600">{correctAnswer}</span>입니다.
                        </p>
                        <button
                          onClick={nextQuestion}
                          className="w-full sm:w-auto px-4 sm:px-6 py-2 sm:py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition-colors text-sm sm:text-base"
                        >
                          {currentQuestion + 1 >= totalQuestions ? '결과 보기' : '다음 문제'}
                        </button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Scores List Modal */}
        {showScores && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setShowScores(false)}>
            <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-8 w-full max-w-2xl mx-4 max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl sm:text-2xl font-bold text-gray-800">🏆 순위표</h2>
                <button
                  onClick={() => setShowScores(false)}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ✕
                </button>
              </div>
              
              {scores.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-4xl mb-4">🎮</div>
                  <p className="text-gray-600">아직 기록이 없습니다.</p>
                  <p className="text-sm text-gray-500 mt-2">첫 번째 기록을 만들어보세요!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {scores.map((score, index) => (
                    <div
                      key={score.id}
                      className={`flex items-center justify-between p-3 sm:p-4 rounded-lg border-2 ${
                        index === 0 ? 'bg-yellow-50 border-yellow-300' :
                        index === 1 ? 'bg-gray-50 border-gray-300' :
                        index === 2 ? 'bg-orange-50 border-orange-300' :
                        'bg-white border-gray-200'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm ${
                          index === 0 ? 'bg-yellow-500' :
                          index === 1 ? 'bg-gray-500' :
                          index === 2 ? 'bg-orange-500' :
                          'bg-gray-400'
                        }`}>
                          {index + 1}
                        </div>
                        <div>
                          <div className="font-semibold text-gray-800">
                            {score.playerNickname}
                          </div>
                          <div className="text-xs text-gray-500">
                            {score.timestamp && formatDate(score.timestamp)}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-gray-800">
                          {score.score}점
                        </div>
                        <div className="text-xs text-gray-500">
                          {score.accuracy}% ({score.correctCount}/{totalQuestions})
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              <div className="mt-6 text-center">
                <button
                  onClick={() => setShowScores(false)}
                  className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                >
                  닫기
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Full Screen Image Modal */}
        {modalImg && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80"
            onClick={() => setModalImg(null)}
          >
            {/* Close icon */}
            <button
              className="absolute top-6 right-6 text-white text-3xl bg-black/50 rounded-full p-2 hover:bg-black/80 focus:outline-none z-50"
              aria-label="Close image"
              onClick={e => { e.stopPropagation(); setModalImg(null); }}
            >
              &#10006;
            </button>

            {/* Photo date header */}
            {(() => {
              if (currentProduct && currentProduct.createdAt) {
                const photoDate = formatDate(currentProduct.createdAt);
                return (
                  <div className="absolute top-6 left-6 text-white bg-black/50 rounded-full px-4 py-2 text-sm font-medium z-50">
                    📅 {photoDate}
                  </div>
                );
              }
              return null;
            })()}

            {/* Image */}
            <img
              src={modalImg}
              alt="허브 이미지"
              className="max-w-[90vw] max-h-[90vh] object-contain"
              onClick={e => e.stopPropagation()}
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = '/h5.png';
              }}
            />
          </div>
        )}
        
        {/* SEO Content Section - Hidden but accessible to search engines */}
        <div className="sr-only">
          <h1>허브게임 - 무료 허브 이름 맞히기 게임</h1>
          <h2>허브 교육 게임으로 재미있게 학습하세요</h2>
          <p>허브게임은 허브 식물의 이름을 맞히는 무료 교육 게임입니다. 3분 타이머와 20문제로 구성되어 있어 시간 제한이 있는 재미있는 학습 경험을 제공합니다. 실제 허브 사진을 통해 시각적 학습 효과를 극대화하며, 순위표를 통해 다른 플레이어와 경쟁할 수 있습니다.</p>
          
          <h3>게임 특징</h3>
          <ul>
            <li>무료 허브게임 - 언제든지 플레이 가능</li>
            <li>3분 타이머로 긴장감 있는 게임</li>
            <li>20문제의 다양한 허브 식물</li>
            <li>실제 허브 사진으로 학습 효과 극대화</li>
            <li>순위표로 경쟁하며 학습 동기 향상</li>
            <li>모바일과 데스크톱 최적화</li>
          </ul>
          
          <h3>허브 학습 효과</h3>
          <p>허브게임을 통해 다양한 허브 식물의 이름과 특징을 자연스럽게 학습할 수 있습니다. 시각적 인식 능력을 향상시키고, 식물에 대한 관심과 지식을 넓힐 수 있는 교육적 가치가 높은 게임입니다.</p>
          
          <h3>게임 방법</h3>
          <ol>
            <li>허브 사진이 나타납니다</li>
            <li>3개의 선택지 중 정답을 고르세요</li>
            <li>맞히면 점수를 얻습니다</li>
            <li>3분 안에 최대한 많은 문제를 맞혀보세요</li>
            <li>순위표에서 다른 플레이어와 경쟁하세요</li>
          </ol>
          
          <h3>키워드</h3>
          <p>허브게임, 허브 이름 맞히기, 허브 퀴즈, 허브 교육 게임, 허브 학습, 허브 식물, 무료 게임, 교육 게임, 식물 게임, 허브 퍼즐, 허브 테스트, 허브 지식, 허브 인식, 허브 식별, 허브다섯메</p>
        </div>
      </div>
    </>
  );
}
