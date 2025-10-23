import React from 'react';
import { useState } from 'react';
import '../styles/solicitudesDescarga.css'; 

function SolicitudesDescarga({ solicitudes, setSolicitudes, isModalOpen, closeModal }) {
    
    const removerDeSolicitudes = (idLibro) => {
        const nuevaLista = solicitudes.filter(libro => libro.id !== idLibro);
        setSolicitudes(nuevaLista);
    };

    const confirmarDescarga = () => {
        if (solicitudes.length === 0) {
            alert("Su lista de solicitudes está vacía.");
            return;
        }
        const titulos = solicitudes.map(libro => `"${libro.titulo}"`).join(', ');
        alert(`Descarga simulada de: ${titulos}. La lista se ha vaciado.`);
        setSolicitudes([]);
        closeModal();
    };

    if (!isModalOpen) {
        return null; // NO renderiza nada si el modal está cerrado
    }

    return (
        <div className="modal-overlay" onClick={closeModal}>
            <div 
                className="solicitudes-modal-content" 
                onClick={(e) => e.stopPropagation()} 
            >
                <button className="modal-close-btn" onClick={closeModal}>✕</button>
                <h3>Ha seleccionado {solicitudes.length} obras:</h3>

                {solicitudes.length === 0 ? (
                    <p className="solicitudes-vacio">
                        Aún no ha solicitado la descarga de ningún libro.
                    </p>
                ) : (
                    <div className="solicitudes-lista">
                        {solicitudes.map((libro) => (
                            <div key={libro.id} className="solicitud-item">
                                <span className="solicitud-titulo">{libro.titulo} por {libro.autor}</span>

                                <button 
                                    className="btn-remover"
                                    onClick={() => removerDeSolicitudes(libro.id)}
                                >
                                    Quitar
                                </button>
                            </div>
                        ))}
                        
                        <div className="solicitudes-acciones">
                            {/* Botón para iniciar la descarga y limpiar el carrito */}
                            <button 
                                className="btn-confirmar"
                                onClick={confirmarDescarga}
                            >
                                Iniciar la Descarga
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default SolicitudesDescarga;