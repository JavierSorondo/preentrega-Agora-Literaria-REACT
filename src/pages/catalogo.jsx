import React, { useState, useEffect } from 'react';
import BookCard from './BookCard';
import SolicitudesDescarga from './solicitudesDescarga'; // Ahora es el Modal
import '../styles/Catalogo.css'; 

// URL de la API de MockAPI
const LIBROS_API_URL = 'https://68ebb9b076b3362414ce7c05.mockapi.io/Libros';


function DownloadIcon({ count, onIconClick }) {
    if (count === 0) {
        return null; // No mostrar nada si la lista está vacía
    }

    return (
        <button className="download-icon-btn" onClick={onIconClick} title="Solicitudes de Descarga">
            {/* Ícono y contador de descargas solicitadas*/}
            <span className="icon-text">📚</span> 
            <span className="download-count">{count}</span>
        </button>
    );
}

function ListaLibros({ agregarASolicitudes }) {
    const [libros, setLibros] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const controller = new AbortController();
        const signal = controller.signal;

        const fetchLibros = async () => {
            try {
                const response = await fetch(LIBROS_API_URL, { signal });
                if (!response.ok) {
                    throw new Error(`Error en la red: ${response.status} ${response.statusText}`);
                }
                const data = await response.json();
                setLibros(data);
                setError(null);
            } catch (err) {
                if (err.name !== 'AbortError') {
                    setError("Lo sentimos, no pudimos cargar el catálogo de libros.");
                }
            } finally {
                setCargando(false);
            }
        };

        fetchLibros();
        return () => {
            controller.abort();
        };
    }, []);

    if (cargando) return <p className="catalogo-loading">Cargando clásicos literarios...</p>;
    if (error) return <p className="catalogo-error">❌ Error: {error}</p>;

    return (
        <div className="catalogo-content">
            <h2 className="section-title">Obras Disponibles</h2>
            
            <div className="libros-grid">
                {libros.map((libro) => (
                    <BookCard 
                        key={libro.id} 
                        book={libro} 
                        onSolicitarDescarga={() => agregarASolicitudes(libro)}
                    />
                ))}
            </div>
        </div>
    );
}


function Catalogo() {
    const [solicitudes, setSolicitudes] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false); 

    const agregarASolicitudes = (libro) => {
        if (!solicitudes.find(s => s.id === libro.id)) {
            setSolicitudes([...solicitudes, libro]);
        } else {
            alert(`"${libro.titulo}" ya está en su lista de solicitudes.`);
        }
    };
    
    const openModal = () => setIsModalOpen(true);
    const closeModal = () => setIsModalOpen(false);

    return (
        <div className="catalogo-container">
            
            <DownloadIcon 
                count={solicitudes.length} 
                onIconClick={openModal} 
            />

            <ListaLibros agregarASolicitudes={agregarASolicitudes} />
            
            <SolicitudesDescarga 
                solicitudes={solicitudes} 
                setSolicitudes={setSolicitudes}
                isModalOpen={isModalOpen}
                closeModal={closeModal}
            />
        </div>
    );
}

export default Catalogo;