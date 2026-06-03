"use client";

import { useRouter } from "next/navigation";

const AdminUsers = () => {
  const router = useRouter();

  const goBack = () => {
    router.back();
  };

  const goHome = () => {
    router.push("/");
  };

  return (
    <div className="admin-wrap">
      <div className="admin-panel">
        <h1>Administración</h1>
        <p>Gestión de usuarios (próximamente)</p>

        <div className="admin-placeholder">Aquí irá la tabla de usuarios</div>

        <div className="admin-actions">
          <button className="btn-back btn-back-outline" type="button" onClick={goBack}>
            Atrás
          </button>
          <button className="btn-back" type="button" onClick={goHome}>
            Ir al inicio
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminUsers;
