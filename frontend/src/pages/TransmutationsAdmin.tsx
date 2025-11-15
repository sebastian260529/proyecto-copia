import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { apiFetch } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { Transmutation } from "../types/models";

export default function TransmutationsApproval() {
  const { token } = useAuth();
  const [transmutations, setTransmutations] = useState<Transmutation[]>([]);

  useEffect(() => {
    const loadData = async () => {
      const res = await apiFetch("/transmutations", "GET", undefined, token!);
      setTransmutations(res || []);
    };
    loadData();
  }, []);

  const handleApprove = async (id: number) => {
    await apiFetch(`/transmutations/${id}/approve`, "PUT", {}, token!);
    const res = await apiFetch("/transmutations", "GET", undefined, token!);
    setTransmutations(res || []);
  };

  const handleReject = async (id: number) => {
    await apiFetch(`/transmutations/${id}/reject`, "PUT", {}, token!);
    const res = await apiFetch("/transmutations", "GET", undefined, token!);
    setTransmutations(res || []);
  };

  const pending = transmutations.filter(t => t.status === "en_proceso");

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-4">Transmutaciones Pendientes</h1>
        
        <div className="bg-white rounded shadow">
          <table className="w-full">
            <thead className="bg-gray-200">
              <tr>
                <th className="p-2 text-left">ID</th>
                <th className="p-2 text-left">Usuario</th>
                <th className="p-2 text-left">Material</th>
                <th className="p-2 text-left">Cantidad</th>
                <th className="p-2 text-left">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {pending.map((t) => (
                <tr key={t.id} className="border-b">
                  <td className="p-2">{t.id}</td>
                  <td className="p-2">{t.user_id}</td>
                  <td className="p-2">{t.material_id}</td>
                  <td className="p-2">{t.quantity}</td>
                  <td className="p-2">
                    <button 
                      onClick={() => handleApprove(t.id!)}
                      className="bg-green-500 text-white px-2 py-1 rounded mr-2"
                    >
                      Aprobar
                    </button>
                    <button 
                      onClick={() => handleReject(t.id!)}
                      className="bg-red-500 text-white px-2 py-1 rounded"
                    >
                      Rechazar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}