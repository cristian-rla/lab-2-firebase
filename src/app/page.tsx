"use client";
import { useEffect, useState } from "react";

import {
  addDoc,
  collection,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore/lite";
import { db } from "../firebase/firebase.config";

interface Empleado {
  id: string;
  nombre: string;
  correo: string;
  rol: string;
}
export default function Home() {
  const [empleado, setEmpleado] = useState<Omit<Empleado, "id">>({
    nombre: "",
    correo: "",
    rol: "",
  });
  const [items, setItems] = useState<Empleado[]>([]);
  useEffect(() => {
    console.log("db instance:", db);
    fetchItems();
  }, []);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<Omit<Empleado, "id">>({
    nombre: "",
    correo: "",
    rol: "",
  });

  const handleAdd = async () => {
    await addDoc(collection(db, "items"), { ...empleado });
    setEmpleado({ nombre: "", correo: "", rol: "" });
    fetchItems();
  };
  const handleDelete = async (id: string) => {
    if (!id) return;
    await deleteDoc(doc(db, "items", id));
    fetchItems();
  };
  const handleEdit = async (id: string, editValue: Omit<Empleado, "id">) => {
    await updateDoc(doc(db, "items", id), { ...editValue });
    fetchItems();
  };
  const fetchItems = async () => {
    const snapshot = await getDocs(collection(db, "items"));
    console.log(
      "Fetched items:",
      snapshot.docs.map((doc) => doc.data()),
    );
    setItems(
      snapshot.docs.map((doc) => ({
        id: doc.id,
        nombre: doc.data().nombre,
        correo: doc.data().correo,
        rol: doc.data().rol,
      })),
    );
  };

  return (
    <div
      className="font-sans grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-
screen p-8 pb-20 gap-16 sm:p-20"
    >
      <h1>NextJS Firebase</h1>
      <label>
        <span className="block mb-2">Nombre</span>
        <input
          type="text"
          className="border-2"
          value={empleado.nombre}
          onChange={(e) => setEmpleado({ ...empleado, nombre: e.target.value })}
        />
      </label>
      <label>
        <span className="block mb-2">Correo</span>
        <input
          type="text"
          className="border-2"
          value={empleado.correo}
          onChange={(e) => setEmpleado({ ...empleado, correo: e.target.value })}
        />
      </label>
      <label>
        <span className="block mb-2">Rol</span>
        <input
          type="text"
          className="border-2"
          value={empleado.rol}
          onChange={(e) => setEmpleado({ ...empleado, rol: e.target.value })}
        />
      </label>
      <button className="border p-2" onClick={handleAdd}>
        Agregar
      </button>
      <ul>
        {items.map((item: Empleado) => (
          <li key={item.id}>
            {editingId === item.id ? (
              <div>
                <input
                  type="text"
                  className="border-2"
                  value={editValue.nombre}
                  onChange={(e) =>
                    setEditValue({ ...editValue, nombre: e.target.value })
                  }
                />
                <input
                  type="text"
                  className="border-2"
                  value={editValue.correo}
                  onChange={(e) =>
                    setEditValue({ ...editValue, correo: e.target.value })
                  }
                />
                <input
                  type="text"
                  className="border-2"
                  value={editValue.rol}
                  onChange={(e) =>
                    setEditValue({ ...editValue, rol: e.target.value })
                  }
                />
              </div>
            ) : (
              `${item.nombre} - ${item.correo} - ${item.rol}`
            )}
            <button
              className="p-2 border bg-yellow-500 text-white cursor-pointer"
              onClick={() => {
                if (editingId === item.id) {
                  setEditingId(null);
                  return;
                }
                setEditingId(item.id);
                setEditValue({
                  nombre: item.nombre,
                  correo: item.correo,
                  rol: item.rol,
                });
              }}
            >
              {editingId === item.id ? "Cancel" : "Edit"}
            </button>
            {editingId === item.id && (
              <button
                className="p-2 border bg-green-500 text-white cursor-pointer"
                onClick={() => {
                  handleEdit(item.id, editValue);
                  setEditingId(null);
                }}
              >
                Save
              </button>
            )}
            <button
              className="p-2 border bg-red-500 text-white cursor-pointer"
              onClick={() => {
                handleDelete(item.id);
              }}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
