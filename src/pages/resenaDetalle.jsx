import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/resenas.css'; // Asumiendo que los estilos están aquí

function ResenaDetalle({ libro, agregarASolicitudes }) {
    const navigate = useNavigate();

    if (!libro) {
        return <p className="resenas-error">Error interno: No se pudo cargar la información del libro.</p>;
    }

    const titulo = libro.titulo || 'Título Desconocido';
    const autor = libro.autor || 'Autor Desconocido';

    // Simulación del contenido de la reseña. 
    // Idealmente, este campo vendría de la API con más texto.
    const reseñaCompleta = libro.reseña || `
        "${titulo}" es una obra monumental de ${autor} que trasciende las épocas. 
        Publicada originalmente en ${libro.id < 5 ? '1850' : '1930'}, esta novela se centra en los temas de 
        la ${libro.id % 2 === 0 ? 'naturaleza humana y la moralidad' : 'búsqueda de la verdad y el destino'}. 
        Su prosa, rica en detalles y simbolismo, la convierte en un pilar indispensable de la literatura universal. 
        Recomendamos su lectura por su profundidad filosófica.
    `; 

    const manejarDescarga = () => {
        agregarASolicitudes(libro); 
    };

    return (
        <div className="resena-detalle-card">
            
            {/* Botón para volver al índice general de reseñas */}
            <button 
                className="btn-back" 
                onClick={() => navigate('/resenas')}
                title="Volver a la lista de reseñas disponibles"
            >
                ← Volver al Índice
            </button>
            
            <h1 className="resena-title">{libro.titulo}</h1>
            <h2 className="resena-author">Autor: {libro.autor}</h2>
            
            <img 
                src={libro.portada} 
                alt={`Portada de ${libro.titulo}`} 
                className="resena-cover"
            />

            <div className="resena-content">
                <h3>Contexto y Análisis</h3>
                
                <p className="resena-text">
                    {reseñaCompleta}
                </p>
                
                {/* Botón funcional de descarga */}
                <button 
                    className="btn-download-resena"
                    onClick={manejarDescarga}
                    title={`Solicitar descarga`}
                >
                    Solicitar descarga
                </button>
                
            </div>
            
            <div style={{ clear: 'both' }}></div> 
        </div>
    );
}

export default ResenaDetalle;