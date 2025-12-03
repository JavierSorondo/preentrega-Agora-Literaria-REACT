import React, { useState, useEffect } from 'react';
import { useAuth } from '../authContext.jsx';
import { updateUser, deleteUser, getAllUsers } from '../userService.js';
import { createBook, updateBook, deleteBook, getAllBooks } from '../bookService.js';
import '../styles/AdminPanel.css';
import { toast } from 'react-toastify';

// -------------------------------------------------------------------
// Helper para contar solicitudes
// -------------------------------------------------------------------
const getRequestCount = (requestsValue) => {
    const requestsString = String(requestsValue || '');
    return requestsString
        .split(',')
        .filter(id => id.trim() !== '')
        .length;
};

// -------------------------------------------------------------------
// Formulario CRUD (Users & Books)
// -------------------------------------------------------------------
// Componente de formulario genérico para User o Book
const CrudForm = ({ item, type, onSubmit, onCancel }) => {
    const isUser = type === 'user';
    const initialFormState = isUser 
        ? { nombre: '', email: '', isAdmin: false, password: '', ...item }
        : { titulo: '', autor: '', anio: '', urlImagen: '', ...item };
    
    // Si estamos editando y no hay un password, no lo incluimos en el estado
    if (item && isUser) {
        delete initialFormState.password;
    }

    const [formData, setFormData] = useState(initialFormState);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData);
    };

    const formTitle = item ? `Editar ${isUser ? 'Usuario' : 'Libro'}: ${isUser ? (item.nombre || item.email) : item.titulo}` : `Crear Nuevo ${isUser ? 'Usuario' : 'Libro'}`;

    return (
        <div className="modal-overlay">
            <form onSubmit={handleSubmit} className="crud-form">
                <h3 className="form-title">{formTitle}</h3>
                
                {/* Campos comunes */}
                {isUser ? (
                    <>
                        <label>Nombre: <input type="text" name="nombre" value={formData.nombre} onChange={handleChange} required /></label>
                        <label>Email: <input type="email" name="email" value={formData.email} onChange={handleChange} required /></label>
                        <label className="checkbox-label">
                            <input type="checkbox" name="isAdmin" checked={formData.isAdmin} onChange={handleChange} />
                            Es Administrador
                        </label>
                        <label>Contraseña: <input type="password" name="password" value={formData.password || ''} onChange={handleChange} required={!item} placeholder={item ? 'Dejar vacío para no cambiar' : ''} /></label>
                    </>
                ) : (
                    <>
                        <label>Título: <input type="text" name="titulo" value={formData.titulo} onChange={handleChange} required /></label>
                        <label>Autor: <input type="text" name="autor" value={formData.autor} onChange={handleChange} required /></label>
                        <label>Año: <input type="number" name="anio" value={formData.anio} onChange={handleChange} required /></label>
                        <label>URL Imagen: <input type="url" name="urlImagen" value={formData.urlImagen} onChange={handleChange} required /></label>
                    </>
                )}
                
                <div className="form-actions">
                    <button type="submit" className="button-primary">{item ? 'Guardar Cambios' : 'Crear'}</button>
                    <button type="button" onClick={onCancel} className="button-secondary">Cancelar</button>
                </div>
            </form>
        </div>
    );
};


// -------------------------------------------------------------------
// Componente principal del Panel de Administración
// -------------------------------------------------------------------
function AdminPanel() {
    const { usuario: currentAdmin, getAllUsers: fetchAllUsersFromContext } = useAuth();
    
    // Estado de la pestaña activa ('users' o 'books')
    const [activeTab, setActiveTab] = useState('users');

    // Estado de los datos y carga
    const [users, setUsers] = useState([]);
    const [books, setBooks] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    // Estado para CRUD
    const [editingUser, setEditingUser] = useState(null);
    const [editingBook, setEditingBook] = useState(null);
    const [isCreatingUser, setIsCreatingUser] = useState(false);
    const [isCreatingBook, setIsCreatingBook] = useState(false);


    // ------------------- Handlers de Carga -------------------

    const loadUsers = async () => {
        setIsLoading(true);
        setError(null);
        try {
            // Usamos la función del AuthContext para validar permisos y cargar
            const result = await fetchAllUsersFromContext();
            if (result.ok) {
                setUsers(result.data); 
            } else {
                setError(result.message);
            }
        } catch (err) {
            setError("Error de red al cargar usuarios.");
        } finally {
            setIsLoading(false);
        }
    };

    const loadBooks = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const loadedBooks = await getAllBooks();
            setBooks(loadedBooks);
        } catch (err) {
            setError("Error al cargar el catálogo de libros.");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (!currentAdmin?.isAdmin) {
             setIsLoading(false);
             setError("Acceso no autorizado.");
             return;
        }

        if (activeTab === 'users') {
            loadUsers();
        } else if (activeTab === 'books') {
            loadBooks();
        }
    }, [activeTab, currentAdmin]); // Dependencias para recarga al cambiar de pestaña


    // ------------------- Handlers de CRUD de USUARIOS -------------------

    const handleUserSubmit = async (formData) => {
        try {
            let result;
            if (formData.id) {
                // UPDATE
                const { id, password, ...rest } = formData;
                // No enviar password si está vacío
                const dataToSend = password ? formData : rest;

                // Prevenir que el admin actual se quite a sí mismo el rol de admin
                if (id === currentAdmin.id && !formData.isAdmin) {
                    toast.error("No puedes quitarte el rol de administrador a ti mismo.");
                    return;
                }
                
                result = await updateUser(id, dataToSend);
                setUsers(users.map(u => (u.id === result.id ? result : u)));
                toast.success(`Usuario ${result.nombre} actualizado.`);

            } else {
                // CREATE
                result = await updateUser(formData);
                setUsers([...users, result]);
                toast.success(`Usuario ${result.nombre} creado.`);
            }
            setEditingUser(null);
            setIsCreatingUser(false);
        } catch (err) {
            toast.error(err.message || "Error en la operación de usuario.");
        }
    };

    const handleUserDelete = async (userId, userName) => {
        if (userId === currentAdmin.id) {
            toast.error("No puedes eliminar al administrador actual.");
            return;
        }
        if (window.confirm(`¿Estás seguro de eliminar al usuario ${userName}? Esta acción es irreversible.`)) {
            try {
                await deleteUser(userId);
                setUsers(users.filter(u => u.id !== userId));
                toast.success(`Usuario ${userName} eliminado.`);
            } catch (err) {
                toast.error(err.message || "Error al eliminar usuario.");
            }
        }
    };

    // ------------------- Handlers de CRUD de LIBROS -------------------

    const handleBookSubmit = async (formData) => {
        try {
            let result;
            if (formData.id) {
                // UPDATE
                result = await updateBook(formData.id, formData);
                setBooks(books.map(b => (b.id === result.id ? result : b)));
                toast.success(`Libro ${result.titulo} actualizado.`);
            } else {
                // CREATE
                result = await createBook(formData);
                setBooks([...books, result]);
                toast.success(`Libro ${result.titulo} creado.`);
            }
            setEditingBook(null);
            setIsCreatingBook(false);
        } catch (err) {
            toast.error(err.message || "Error en la operación de libro.");
        }
    };

    const handleBookDelete = async (bookId, bookTitle) => {
        if (window.confirm(`¿Estás seguro de eliminar el libro ${bookTitle}? Esta acción es irreversible.`)) {
            try {
                await deleteBook(bookId);
                setBooks(books.filter(b => b.id !== bookId));
                toast.success(`Libro ${bookTitle} eliminado.`);
            } catch (err) {
                toast.error(err.message || "Error al eliminar libro.");
            }
        }
    };


    // ------------------- Renderizado de Contenido -------------------

    if (!currentAdmin?.isAdmin) {
        return (
            <div className="error-box">
                <h1 className="error-title">Acceso Restringido</h1>
                <p>Solo los administradores tienen acceso a este panel.</p>
            </div>
        );
    }
    
    if (isLoading) {
        return (
            <div className="loading-container">
                <p className="loading-text">Cargando datos de administración...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="error-box">
                <h1 className="error-title">Error de Carga</h1>
                <p>{error}</p>
            </div>
        );
    }


    const renderUserTable = () => (
        <>
            <button className="button-add" onClick={() => setIsCreatingUser(true)}>+ Agregar Nuevo Usuario</button>
            <div className="table-responsive">
                <table className="crud-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Nombre</th>
                            <th>Email</th>
                            <th>Rol</th>
                            <th>Solicitudes</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(user => (
                            <tr key={user.id}>
                                <td>{user.id}</td>
                                <td>{user.nombre}</td>
                                <td>{user.email}</td>
                                <td>
                                    <span className={`role-tag ${user.isAdmin ? 'tag-admin' : 'tag-user'}`}>
                                        {user.isAdmin ? 'ADMINISTRADOR' : 'USUARIO'}
                                    </span>
                                </td>
                                <td>{getRequestCount(user.requests)}</td>
                                <td>
                                    <button className="button-edit" onClick={() => setEditingUser(user)}>Editar</button>
                                    <button className="button-delete" onClick={() => handleUserDelete(user.id, user.nombre)}>Eliminar</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {isCreatingUser && (
                <CrudForm 
                    type="user" 
                    item={{isAdmin: false}} 
                    onSubmit={handleUserSubmit} 
                    onCancel={() => setIsCreatingUser(false)} 
                />
            )}
            {editingUser && (
                <CrudForm 
                    type="user" 
                    item={editingUser} 
                    onSubmit={handleUserSubmit} 
                    onCancel={() => setEditingUser(null)} 
                />
            )}
        </>
    );

    const renderBookTable = () => (
        <>
            <button className="button-add" onClick={() => setIsCreatingBook(true)}>+ Agregar Nuevo Libro</button>
            <div className="table-responsive">
                <table className="crud-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Título</th>
                            <th>Autor</th>
                            <th>Año</th>
                            <th>URL Imagen</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {books.map(book => (
                            <tr key={book.id}>
                                <td>{book.id}</td>
                                <td>{book.titulo}</td>
                                <td>{book.autor}</td>
                                <td>{book.anio}</td>
                                <td className="image-url-cell">{book.urlImagen}</td>
                                <td>
                                    <button className="button-edit" onClick={() => setEditingBook(book)}>Editar</button>
                                    <button className="button-delete" onClick={() => handleBookDelete(book.id, book.titulo)}>Eliminar</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {isCreatingBook && (
                <CrudForm 
                    type="book" 
                    item={{}} 
                    onSubmit={handleBookSubmit} 
                    onCancel={() => setIsCreatingBook(false)} 
                />
            )}
            {editingBook && (
                <CrudForm 
                    type="book" 
                    item={editingBook} 
                    onSubmit={handleBookSubmit} 
                    onCancel={() => setEditingBook(null)} 
                />
            )}
        </>
    );

    const renderMessageTable = () => (
        <p>Gestión de mensajes aún no implementada.</p>
    );

    return (
        <div className="admin-panel">
            <h1 className="admin-title">Panel de Administración</h1>
            <p className="admin-subtitle">Gestión de usuarios, catálogo y mensajes.</p>

            {/* Pestañas de Navegación */}
            <div className="tab-navigation">
                <button 
                    className={`tab-button ${activeTab === 'users' ? 'active' : ''}`} 
                    onClick={() => setActiveTab('users')}>
                    Gestión de Usuarios
                </button>
                <button 
                    className={`tab-button ${activeTab === 'books' ? 'active' : ''}`} 
                    onClick={() => setActiveTab('books')}>
                    Gestión de Libros
                </button>
                <button 
                    className={`tab-button ${activeTab === 'msg' ? 'active' : ''}`} 
                    onClick={() => setActiveTab('msg')}>
                    Gestión de Mensajes
                </button>
            </div>

            {/* Contenido de la Pestaña */}
            <section className="admin-section">
                <h2 className="section-title">
                    {activeTab === 'users' ? 'CRUD de Usuarios' 
                    : activeTab === 'books' ?'CRUD de Catálogo de Libros'
                    : 'Mensajes de Contacto'}
                </h2>
                <div className="section-content">
                    {activeTab === 'users' ? renderUserTable() 
                    : activeTab === 'books' ? renderBookTable()
                    :renderMessageTable}
                </div>
            </section>

            {/* Mensajes de Contacto  
            <section className="admin-section">
                <h2 className="section-title">Mensajes de Contacto (Simulado)</h2>
                <p className="admin-warning-box">
                    <strong>NOTA:</strong> Esta sección solo es mockeada. Para un CRUD real de mensajes, se necesitaría un endpoint dedicado.
                </p>
                
                <div className="messages-container">
                    <div className="message-card">
                        <p className="message-sender">De: Juan Pérez &lt;juan.perez@ejemplo.com&gt;</p>
                        <p className="message-body">"El catálogo es genial, pero la paginación no funciona bien en mi tablet."</p>
                        <span className="message-date">29/11/2025</span>
                    </div>
                    <div className="message-card">
                        <p className="message-sender">De: María López &lt;maria.lopez@ejemplo.com&gt;</p>
                        <p className="message-body">"Me gustaría solicitar el libro 'Cien años de soledad'. ¿Cómo funciona el proceso de descarga?"</p>
                        <span className="message-date">28/11/2025</span>
                    </div>
                </div>
            </section>*/}
        </div>
    );
}

export default AdminPanel;
