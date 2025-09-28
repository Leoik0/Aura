import { useState, useEffect } from "react";
import {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  doc,
  getDoc,
  setDoc,
} from "firebase/firestore";
import { db } from "../config/firebase";
import { questions } from "../data/questions";

export default function AuraTest({ username, userPhoto, userId, showRank }) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [scoreList, setScoreList] = useState([]);
  const [result, setResult] = useState(null);
  const [rankList, setRankList] = useState([]);

  useEffect(() => {
    const savedResult = localStorage.getItem("auraResult");
    if (savedResult) {
      setResult(JSON.parse(savedResult));
      return;
    }

    if (!userId) return;

    const init = async () => {
      await loadRank();
      await checkCompletion();
    };

    init();
  }, [userId]);

  const loadRank = async () => {
    const rankQuery = query(
      collection(db, "rank"),
      orderBy("totalScore", "desc")
    );
    const snapshot = await getDocs(rankQuery);
    setRankList(snapshot.docs.map((doc) => doc.data()));
  };

  const checkCompletion = async () => {
    try {
      const docRef = doc(db, "users", userId);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data && data.completed) {
          const saved = {
            username: data.username || username,
            userPhoto: data.userPhoto || userPhoto,
            totalScore: data.result?.totalScore || 0,
            auraLevel: data.result?.auraLevel || "",
            userId: userId,
          };
          setResult(saved);
          localStorage.setItem("completed", "true");
          localStorage.setItem("auraResult", JSON.stringify(saved));
          localStorage.setItem("userPhoto", saved.userPhoto || "");
          localStorage.setItem("username", saved.username || "");
        }
      }
    } catch (error) {
      console.error("Erro ao verificar conclusão:", error);
    }
  };

  const saveCompletion = async (finalResult) => {
    if (!userId) return;

    try {
      await setDoc(doc(db, "users", userId), {
        completed: true,
        result: finalResult,
        username: finalResult.username,
        userPhoto: finalResult.userPhoto || "",
      });

      localStorage.setItem("completed", "true");
      localStorage.setItem("auraResult", JSON.stringify(finalResult));
      localStorage.setItem("userPhoto", finalResult.userPhoto || "");
      localStorage.setItem("username", finalResult.username || "");
    } catch (error) {
      console.error("Erro ao salvar conclusão:", error);
    }
  };

  const saveResult = async (finalResult) => {
    try {
      await addDoc(collection(db, "rank"), {
        ...finalResult,
        userPhoto: finalResult.userPhoto || "",
      });
      loadRank();
    } catch (error) {
      console.error("Erro ao salvar no Firestore:", error);
    }
  };

  const selectAnswer = (points) => {
    setScoreList([...scoreList, points]);
    if (currentQuestion + 1 < questions.length) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      calculateResult();
    }
  };

  const calculateResult = async () => {
    const totalScore = scoreList.reduce((acc, p) => acc + p, 0);
    const auraLevel = getAuraLevel(totalScore);

    const finalResult = {
      username: username || localStorage.getItem("username") || "Usuário",
      userPhoto: userPhoto || localStorage.getItem("userPhoto") || "",
      totalScore,
      auraLevel,
      userId,
    };

    setResult(finalResult);
    localStorage.setItem("username", finalResult.username);
    localStorage.setItem("userPhoto", finalResult.userPhoto);
    localStorage.setItem("auraResult", JSON.stringify(finalResult));
    await saveResult(finalResult);
    await saveCompletion(finalResult);
  };

  const getAuraLevel = (score) => {
    if (score >= 300000) return "Goat 💫";
    if (score >= 200000) return "Aura Lendária 🌌";
    if (score >= 100000) return "Aura Suprema ✨";
    if (score >= 50000) return "Aura da pro gasto 🌟";
    if (score >= 10000) return "Aura Betinha 🌙";
    if (score >= 5000) return "Frango 🐔";
    return "Aura Baixa 🌑";
  };

  if (result) {
    return (
      <div
        id="result"
        className="flex flex-col items-center justify-center w-[90vh]  min-h-screen text-white text-center"
        style={{
          background:
            "linear-gradient(to bottom right, #0f0c29, #302b63, #24243e)",
        }}
      >
        <h2 className="text-3xl font-bold mb-4 drop-shadow-lg">Resultado</h2>

        {result.userPhoto && (
          <img
            src={result.userPhoto}
            alt="Foto"
            className="w-24 h-24 rounded-full border-4 border-white shadow-[0_0_25px_cyan] mb-4"
          />
        )}

        {result.username && (
          <p className="text-lg font-semibold">{result.username}</p>
        )}

        <p className="text-lg">
          <span className="font-bold">Pontuação:</span> {result.totalScore}
        </p>
        <p className="text-xl mt-2">
          <span className="font-bold">Aura:</span> {result.auraLevel}
        </p>

        <div className="flex gap-4 mt-6">
          <button
            onClick={showRank}
            className="px-5 py-2 rounded-xl border-2 border-yellow-400 text-white text-lg font-semibold shadow-[0_0_15px_yellow] hover:bg-yellow-400 hover:text-black hover:shadow-[0_0_30px_yellow] transition"
          >
            Ver Ranking 🏆
          </button>
        </div>
      </div>
    );
  }

  const question = questions[currentQuestion];

  return (
    <div className="flex flex-col justify-center items-center rounded-3xl h-[90vh] text-white text-center bg-gradient-to-br from-[#000428] to-[#004e92] px-4">
      <h2 className="text-lg sm:text-xl md:text-2xl font-bold mb-4 drop-shadow-[0_0_10px_cyan]">
        {question.q}
      </h2>

      <div className="grid grid-cols-2 gap-3 w-full max-w-md">
        {question.options.map((opt, i) => (
          <button
            key={i}
            onClick={() => selectAnswer(opt.points)}
            className="px-2 py-2 sm:px-4 sm:py-3 rounded-lg border-2 border-cyan-400 text-white text-sm sm:text-base font-semibold shadow-[0_0_10px_cyan] hover:bg-cyan-400 hover:text-black hover:shadow-[0_0_20px_cyan] transition"
          >
            {opt.text}
          </button>
        ))}
      </div>
    </div>
  );
}
