import { useEffect, useState } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import Login from "./pages/Login";
import Rank from "./pages/Rank";
import AuraTest from "./components/AuraTest";
import { db } from "./config/firebase";

export default function App() {
  const [userId, setUserId] = useState(null);
  const [username, setUsername] = useState("");
  const [userPhoto, setUserPhoto] = useState("");
  const [alreadyCompleted, setAlreadyCompleted] = useState(false);
  const [userPhotoFile, setUserPhotoFile] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    const uid = localStorage.getItem("userId");
    const name = localStorage.getItem("username");
    const photo = localStorage.getItem("userPhoto");
    const completed = localStorage.getItem("completed");

    if (uid) {
      setUserId(uid);
      setUsername(name || "");
      setUserPhoto(photo || "");

      if (completed === "true") {
        setAlreadyCompleted(true);
        navigate("/auratest", { replace: true });
      } else {
        checkUserCompletion(uid);
      }
    }
  }, []);

  const checkUserCompletion = async (uid) => {
    try {
      const docRef = doc(db, "users", uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.completed) {
          setAlreadyCompleted(true);
          localStorage.setItem("completed", "true");
          localStorage.setItem("auraResult", JSON.stringify(data.result));
          localStorage.setItem("userPhoto", data.userPhoto || "");
          navigate("/auratest", { replace: true });
        }
      }
    } catch (error) {
      console.error("Erro ao verificar conclusão:", error);
    }
  };

  const handleStart = async () => {
    if (!username || !userPhotoFile) {
      alert("Digite seu nome e envie sua foto");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = async () => {
      const photoDataUrl = reader.result;

      localStorage.setItem("username", username);
      localStorage.setItem("userPhoto", photoDataUrl);
      localStorage.setItem("started", "true");

      setUserPhoto(photoDataUrl);

      navigate("/auratest");
    };

    reader.readAsDataURL(userPhotoFile);
  };

  return (
    <div
      className="min-h-screen bg-cover bg-center flex items-center justify-center"
      style={{ backgroundImage: "url('/aura.jpg')" }}
    >
      <Routes>
        <Route path="/" element={<Login onLogin={setUserId} />} />

        <Route
          path="/start"
          element={
            alreadyCompleted ? (
              <Navigate to="/auratest" replace />
            ) : (
              <div className="bg-white bg-opacity-80 p-8 rounded-lg shadow-lg text-center max-w-md w-full">
                <h1 className="text-3xl font-bold mb-6 text-purple-700">
                  Analisador de Aura
                </h1>

                <input
                  id="username"
                  name="username"
                  type="text"
                  maxLength={12}
                  placeholder="Digite seu nome"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="border border-gray-300 p-2 rounded w-full mb-4 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />

                <div className="mb-4">
                  <label className="flex flex-col items-center px-4 py-2 bg-purple-600 text-white rounded-lg shadow-lg cursor-pointer hover:bg-purple-700 transition">
                    <span className="text-sm font-medium">Escolher foto</span>
                    <input
                      id="userPhoto"
                      name="userPhoto"
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        setUserPhoto(URL.createObjectURL(e.target.files[0]));
                        setUserPhotoFile(e.target.files[0]);
                      }}
                      className="hidden"
                    />
                  </label>

                  {userPhoto && (
                    <div className="mt-4 flex justify-center">
                      <img
                        src={userPhoto}
                        alt="Preview"
                        className="w-32 h-32 object-cover rounded-full border-4 border-purple-500 shadow-md"
                      />
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleStart}
                  className="bg-purple-600 text-white px-6 py-2 rounded hover:bg-purple-700 transition"
                >
                  Começar
                </button>
              </div>
            )
          }
        />

        <Route
          path="/auratest"
          element={
            alreadyCompleted || localStorage.getItem("started") ? (
              <AuraTest
                username={username}
                userPhoto={userPhoto}
                userId={userId}
                showRank={() => navigate("/rank", { replace: true })}
              />
            ) : (
              <Navigate to="/start" replace />
            )
          }
        />

        <Route path="/rank" element={<Rank />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}
