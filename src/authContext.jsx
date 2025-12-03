import React, { createContext, useContext, useState, useEffect } from "react";
import { toast } from "react-toastify";
// 🔑 Importamos la nueva función getAllUsers del servicio y la renombramos
import { createUser, getUserByEmail, updateRequests, getAllUsers as getAllUsersService } from "./userService.js"; 

/**
 * AuthContext centraliza:
 * - usuario (objeto tal como viene de MockAPI)
 * - requests (array en memoria): IDs de libros solicitados
 * - funciones: login, logout, createUser, addRequest, removeRequest, clearRequests, getAllUsers
 */

const AuthContext = createContext();

// -------------------------------------------------------------------
// HELPERS
// -------------------------------------------------------------------

// Helper: convertir string "id1,id2" -> array ['id1','id2'] (sin vacíos)
function parseRequestsString(reqString) {
    if (!reqString) return [];
    if (Array.isArray(reqString)) return reqString.map(String);
    return String(reqString)
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s.length > 0);
}

// Helper: convertir array -> string
function stringifyRequestsArray(arr) {
    if (!arr || arr.length === 0) return "";
    return arr.join(",");
}

// -------------------------------------------------------------------
// PROVIDER
// -------------------------------------------------------------------

export function AuthProvider({ children }) {
    const [usuario, setUsuario] = useState(null);
    const [loading, setLoading] = useState(true);

    // UI: control del formulario de login (opcional)
    const [mostrarLogin, setMostrarLogin] = useState(false);
    const toggleLogin = () => setMostrarLogin((prev) => !prev);

    // Carrito en memoria (array de ids como strings)
    const [requests, setRequests] = useState([]);

    // CARGAR sesión guardada al iniciar
    useEffect(() => {
        const saved = localStorage.getItem("agora_user");
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                setUsuario(parsed);
                // inicializar requests desde saved.requests (string -> array)
                const reqs = parseRequestsString(parsed.requests);
                setRequests(reqs);
            } catch (e) {
                console.error("Error parseando usuario guardado:", e);
                localStorage.removeItem("agora_user"); // Limpiar dato corrupto
            }
        }
        setLoading(false);
    }, []);


    // ------------------------------------------------------------
    // LOGIN: busca usuario por email y compara password
    // ------------------------------------------------------------
    async function login(email, password) {
        try {
            // 1. Usar el servicio para obtener al usuario por email
            const foundUser = await getUserByEmail(email); 

            if (!foundUser || foundUser.password !== password) {
                return { ok: false, message: "Email o contraseña incorrectos" };
            }

            // 2. Lógica de Contexto: Establecer la sesión y persistir
            const reqs = parseRequestsString(foundUser.requests);
            setUsuario(foundUser);
            setRequests(reqs);
            localStorage.setItem("agora_user", JSON.stringify(foundUser));
            toast.success(`Bienvenido, ${foundUser.nombre}`);

            return { ok: true };
        } catch (error) {
            console.error("Error al intentar logear:", error);
            return { ok: false, message: "Error de red o servidor" };
        }
    }

    // ------------------------------------------------------------
    // LOGOUT: limpiar usuario y carrito en memoria 
    // ------------------------------------------------------------
    function logout() {
        setUsuario(null);
        setRequests([]); 
        localStorage.removeItem("agora_user");
        toast.info("Sesión cerrada");
    }

    // ------------------------------------------------------------
    // Crear usuario (Lógica de Contexto: Validación + Servicio + Sesión)
    // ------------------------------------------------------------
    async function createUser(newUser) {
        try {
            // 1. Validación de existencia (uso de Servicio)
            const exists = await getUserByEmail(newUser.email);
            if (exists) {
                 return { ok: false, message: "Este email ya está registrado." };
            }
            
            // 2. Creación del usuario (uso de Servicio)
            const created = await createUser(newUser); // Se llama a la función importada

            // 3. Lógica de Contexto: Notificación
            toast.success(`Registro exitoso para ${created.nombre}`);
            
            // Nota: Aquí podrías llamar a login(newUser.email, newUser.password) si deseas auto-loguear
            return { ok: true, data: created };

        } catch (error) {
            console.error("Error creando usuario:", error);
            // Captura errores lanzados desde el servicio (ej. "Error al crear usuario en el servidor")
            return { ok: false, message: error.message || "Error al registrar" };
        }
    }
    
    // ------------------------------------------------------------
    // OBTENER TODOS LOS USUARIOS (para AdminPanel)
    // ------------------------------------------------------------
    async function getAllUsers() {
        // La lógica de negocio indica: Un usuario debe ser Admin para ver esta lista
        if (!usuario?.isAdmin) {
            toast.error("Acceso denegado: Se requieren permisos de administrador.");
            return { ok: false, message: "No autorizado" };
        }

        try {
            const users = await getAllUsersService(); // Llama a la función del servicio
            // Retorna los datos y un estado 'ok' para manejar errores
            return { ok: true, data: users };
        } catch (error) {
            console.error("Error obteniendo todos los usuarios:", error);
            toast.error("Error al cargar la lista de usuarios del servidor.");
            return { ok: false, message: error.message || "Error al cargar usuarios" };
        }
    }


    // ------------------------------------------------------------
    // Actualizar campo requests del usuario en MockAPI (Usa Servicio)
    // ------------------------------------------------------------
    async function persistRequestsToBackend(updatedRequestsArray) {
        if (!usuario || !usuario.id) {
            console.warn("persistRequestsToBackend: no hay usuario logueado");
            return { ok: false, message: "No hay usuario logueado" };
        }

        const requestsString = stringifyRequestsArray(updatedRequestsArray);

        try {
            // 1. Persistencia (uso de Servicio)
            const updatedUserFromApi = await updateRequests(usuario.id, requestsString);

            // 2. Lógica de Contexto: Actualizar estado local y localStorage
            const finalUser = { ...usuario, ...updatedUserFromApi }; 
            setUsuario(finalUser);
            localStorage.setItem("agora_user", JSON.stringify(finalUser));

            return { ok: true, data: updatedUserFromApi };
        } catch (error) {
            console.error("Error al persistir requests:", error);
            return { ok: false, message: error.message || "Error de red" };
        }
    }

    // Las funciones addRequest, removeRequest, y clearRequests 
    // permanecen iguales ya que internamente llaman a persistRequestsToBackend.

    // ------------------------------------------------------------
    // addRequest(libroId)
    // ------------------------------------------------------------
    async function addRequest(libroId) {
        if (!usuario) {
            toast.warning("Debes iniciar sesión para agregar solicitudes");
            return { ok: false, message: "No autenticado" };
        }

        const idStr = String(libroId);
        if (requests.includes(idStr)) {
            toast.info("Este libro ya está en tu lista de solicitudes.");
            return { ok: false, message: "Ya agregado" };
        }

        const updated = [...requests, idStr];

        const res = await persistRequestsToBackend(updated);
        if (!res.ok) {
            toast.error("Error al guardar la solicitud.");
            return { ok: false, message: res.message || "Error guardando" };
        }

        setRequests(updated);
        toast.success("Solicitud añadida con éxito.");
        return { ok: true };
    }

    // ------------------------------------------------------------
    // removeRequest(libroId)
    // ------------------------------------------------------------
    async function removeRequest(libroId) {
        if (!usuario) {
            return { ok: false, message: "No autenticado" };
        }
        const idStr = String(libroId);
        const updated = requests.filter((r) => r !== idStr);

        const res = await persistRequestsToBackend(updated);
        if (!res.ok) {
             toast.error("Error al eliminar la solicitud.");
            return { ok: false, message: res.message || "Error guardando" };
        }

        setRequests(updated);
        toast.info("Solicitud eliminada.");
        return { ok: true };
    }

    // ------------------------------------------------------------
    // clearRequests()
    // ------------------------------------------------------------
    async function clearRequests() {
        if (!usuario) {
            return { ok: false, message: "No autenticado" };
        }

        const res = await persistRequestsToBackend([]);
        if (!res.ok) {
             toast.error("Error al vaciar las solicitudes.");
            return { ok: false, message: res.message || "Error guardando" };
        }

        setRequests([]);
        toast.success("Todas las solicitudes han sido borradas.");
        return { ok: true };
    }
    
    // Si la aplicación está cargando (leyendo localStorage), muestra un mensaje
    if (loading) {
        return <div className="p-8 text-center text-lg text-gray-600">Cargando aplicación...</div>;
    }

    return (
        <AuthContext.Provider
            value={{
                usuario,
                isAdmin: usuario?.isAdmin || false,
                login,
                logout,
                createUser,
                getAllUsers, // 🔑 Expuesto al hook useAuth()
                loading,
                mostrarLogin,
                toggleLogin,
                // carrito / requests
                requests, // array de ids (strings)
                addRequest,
                removeRequest,
                clearRequests,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

// -------------------------------------------------------------------
// HOOK DE CONSUMO
// -------------------------------------------------------------------

export function useAuth() {
    return useContext(AuthContext);
}



