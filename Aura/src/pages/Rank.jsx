import { useEffect, useState } from "react";
import { collection, query, orderBy, limit, getDocs } from "firebase/firestore";
import { db } from "../config/firebase";
import { useNavigate } from "react-router-dom";

export default function Rank() {
  const [rankList, setRankList] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRank = async () => {
      try {
        const rankQuery = query(
          collection(db, "rank"),
          orderBy("totalScore", "desc"),
          limit(100)
        );

        const querySnapshot = await getDocs(rankQuery);
        const ranks = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setRankList(ranks);
      } catch (error) {
        console.error("Erro ao buscar ranking:", error);
      }
    };

    fetchRank();
  }, []);

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-[#000428] to-[#004e92] text-white flex flex-col items-center px-4 py-6"
      style={{ backgroundAttachment: "fixed" }}
    >
      <button
        onClick={() => navigate("/auratest")}
        className="self-start mb-4 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-700 transition font-semibold shadow-[0_0_10px_cyan]"
      >
        ⬅ Voltar para AuraTest
      </button>

      <h2 className="text-2xl sm:text-3xl font-bold mb-6 drop-shadow-[0_0_15px_gold]">
        🏆 Ranking - Top 100
      </h2>

      <div className="w-full max-w-4xl h-[80vh] overflow-y-auto bg-black/20 rounded-lg p-2">
        <table className="w-full border-collapse text-sm sm:text-base">
          <thead className=" top-0 bg-black/50 z-10">
            <tr className="text-white">
              <th className="p-2 sm:p-3 text-left">Posição</th>
              <th className="p-2 sm:p-3 text-left">Foto</th>
              <th className="p-2 sm:p-3 text-left">Nome</th>
              <th className="p-2 sm:p-3 text-left">Título</th>
              <th className="p-2 sm:p-3 text-left">Aura Ego</th>
            </tr>
          </thead>
          <tbody>
            {rankList.map((user, index) => (
              <tr
                key={user.id}
                className={`border-b border-cyan-700 hover:bg-cyan-800 transition ${
                  index < 3 ? "font-bold text-yellow-300" : ""
                }`}
              >
                <td className="p-2 sm:p-3">{index + 1}</td>
                <td className="p-2 sm:p-3">
                  <img
                    src={user.userPhoto || "/default-profile.png"}
                    alt={user.username}
                    className="w-10 h-10 sm:w-[100px] sm:h-[100px] rounded-full object-cover border-2 border-cyan-400 shadow-[0_0_10px_cyan]"
                  />
                </td>
                <td className="p-2 sm:p-3">{user.username}</td>
                <td className="p-2 sm:p-3">{user.auraLevel}</td>
                <td className="p-2 sm:p-3">{user.totalScore}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
