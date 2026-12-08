// src/pages/admin/Clients.tsx
import { useEffect, useState } from "react";
import {
  PencilIcon, TrashIcon, PlusIcon, EyeIcon, EyeSlashIcon,
  ChevronUpIcon, ChevronDownIcon, Bars3Icon,
} from "@heroicons/react/24/outline";
import { getAllClients, deleteClient, updateClient, reorderClients, type Client } from "../../api/clients";

export default function ClientsAdmin() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showInactive, setShowInactive] = useState(false);
  const [savingOrder, setSavingOrder] = useState(false);
  const [dragId, setDragId] = useState<number | null>(null);
  const [overId, setOverId] = useState<number | null>(null);

  useEffect(() => {
    loadClients();
  }, []);

  async function loadClients() {
    try {
      setLoading(true);
      const data = await getAllClients();
      setClients(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleToggleActive(id: number, currentStatus: boolean) {
    try {
      await updateClient(id, { is_active: !currentStatus });
      await loadClients();
    } catch (err: any) {
      alert("Error al cambiar estado: " + err.message);
    }
  }

  async function handleDelete(id: number, name: string) {
    if (!confirm(`¿Eliminar cliente "${name}"?`)) return;
    
    try {
      await deleteClient(id);
      await loadClients();
    } catch (err: any) {
      alert("Error al eliminar: " + err.message);
    }
  }

  /** Guarda un nuevo orden (lista completa, incluidos inactivos). */
  async function saveOrder(next: Client[]) {
    const previous = clients;
    setClients(next.map((c, i) => ({ ...c, order_index: i + 1 })));
    setSavingOrder(true);
    try {
      await reorderClients(next.map((c) => c.id));
    } catch (err: any) {
      setClients(previous);
      alert("No se pudo guardar el orden: " + err.message);
    } finally {
      setSavingOrder(false);
    }
  }

  /** Sube (-1) o baja (+1) un cliente respecto al vecino visible. */
  function move(id: number, dir: -1 | 1) {
    const visible = filteredClients;
    const pos = visible.findIndex((c) => c.id === id);
    const neighbor = visible[pos + dir];
    if (!neighbor) return;
    const next = [...clients];
    const a = next.findIndex((c) => c.id === id);
    const b = next.findIndex((c) => c.id === neighbor.id);
    [next[a], next[b]] = [next[b], next[a]];
    saveOrder(next);
  }

  /** Arrastrar y soltar: coloca el cliente arrastrado en el lugar del destino. */
  function dropOn(targetId: number) {
    const fromId = dragId;
    setDragId(null);
    setOverId(null);
    if (fromId == null || fromId === targetId) return;
    const next = [...clients];
    const from = next.findIndex((c) => c.id === fromId);
    const [item] = next.splice(from, 1);
    const to = next.findIndex((c) => c.id === targetId);
    next.splice(from <= to ? to + 1 : to, 0, item);
    saveOrder(next);
  }

  const filteredClients = showInactive 
    ? clients 
    : clients.filter(c => c.is_active);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Cargando clientes...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-600">Error: {error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Clientes</h1>
          <p className="text-gray-500 mt-1">
            Gestiona los clientes que aparecen en la página principal
          </p>
        </div>
        <a
          href="/admin/clients/new"
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <PlusIcon className="w-5 h-5" />
          Nuevo Cliente
        </a>
      </div>

      {/* Filtros */}
      <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={showInactive}
            onChange={(e) => setShowInactive(e.target.checked)}
            className="w-4 h-4 text-blue-600 rounded"
          />
          <span className="text-sm text-gray-700">Mostrar inactivos</span>
        </label>
        <div className="text-sm text-gray-500">
          Total: {filteredClients.length} cliente(s)
        </div>
        {savingOrder && <div className="text-sm text-blue-600">Guardando orden...</div>}
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Orden
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Logo
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Nombre
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Sector
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Estado
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredClients.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                  No hay clientes {showInactive ? "" : "activos"}
                </td>
              </tr>
            ) : (
              filteredClients.map((client, i) => (
                <tr
                  key={client.id}
                  draggable={!savingOrder}
                  onDragStart={(e) => {
                    setDragId(client.id);
                    e.dataTransfer.effectAllowed = "move";
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (overId !== client.id) setOverId(client.id);
                  }}
                  onDragLeave={() => setOverId((o) => (o === client.id ? null : o))}
                  onDrop={(e) => {
                    e.preventDefault();
                    dropOn(client.id);
                  }}
                  onDragEnd={() => {
                    setDragId(null);
                    setOverId(null);
                  }}
                  className={`transition ${
                    dragId === client.id ? "opacity-40" : "hover:bg-gray-50"
                  } ${overId === client.id && dragId !== client.id ? "bg-blue-50 outline outline-2 outline-blue-300" : ""}`}
                >
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <Bars3Icon className="w-5 h-5 cursor-grab text-gray-400" title="Arrastra para mover" />
                      <span className="w-5 text-center text-sm text-gray-500">{i + 1}</span>
                      <div className="flex flex-col">
                        <button
                          type="button"
                          onClick={() => move(client.id, -1)}
                          disabled={i === 0 || savingOrder}
                          className="rounded p-0.5 text-gray-500 hover:bg-gray-200 hover:text-gray-900 disabled:opacity-25 disabled:hover:bg-transparent"
                          title="Subir"
                          aria-label={`Subir ${client.name}`}
                        >
                          <ChevronUpIcon className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => move(client.id, 1)}
                          disabled={i === filteredClients.length - 1 || savingOrder}
                          className="rounded p-0.5 text-gray-500 hover:bg-gray-200 hover:text-gray-900 disabled:opacity-25 disabled:hover:bg-transparent"
                          title="Bajar"
                          aria-label={`Bajar ${client.name}`}
                        >
                          <ChevronDownIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center overflow-hidden">
                      {client.logo_url ? (
                        <img
                          src={client.logo_url}
                          alt={client.name}
                          className="w-10 h-10 object-contain"
                        />
                      ) : (
                        <span className="text-2xl">🏢</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">
                      {client.name}
                    </div>
                    <div className="text-sm text-gray-500 truncate max-w-md">
                      {client.blurb}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                      {client.sector}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => handleToggleActive(client.id, client.is_active)}
                      className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full transition ${
                        client.is_active
                          ? "bg-green-100 text-green-800 hover:bg-green-200"
                          : "bg-gray-100 text-gray-800 hover:bg-gray-200"
                      }`}
                    >
                      {client.is_active ? (
                        <>
                          <EyeIcon className="w-3 h-3" />
                          Activo
                        </>
                      ) : (
                        <>
                          <EyeSlashIcon className="w-3 h-3" />
                          Inactivo
                        </>
                      )}
                    </button>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end gap-2">
                      <a
                        href={`/admin/clients/${client.id}/edit`}
                        className="text-blue-600 hover:text-blue-900 p-2 rounded hover:bg-blue-50 transition"
                        title="Editar"
                      >
                        <PencilIcon className="w-5 h-5" />
                      </a>
                      <button
                        onClick={() => handleDelete(client.id, client.name)}
                        className="text-red-600 hover:text-red-900 p-2 rounded hover:bg-red-50 transition"
                        title="Eliminar"
                      >
                        <TrashIcon className="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-2">💡 Información</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Los clientes activos aparecen en la sección "Nuestros clientes" del sitio público</li>
          <li>• Cambia el orden con las flechas ↑ ↓ o arrastrando la fila (≡). Se guarda solo y es el orden del carrusel</li>
          <li>• Los clientes nuevos se agregan al final</li>
          <li>• Los logos se guardan en Supabase Storage</li>
          <li>• Eliminar un cliente solo lo marca como inactivo (soft delete)</li>
        </ul>
      </div>
    </div>
  );
}