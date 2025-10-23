import { useState } from 'react';
import '../styles/contacto.css';

function Contacto() {
  const [nombre, setNombre] = useState(''); 
  const [correo, setCorreo] = useState('');
  const [mensaje, setmensaje] = useState('');

  const manejarEnvio = (e) => {
    e.preventDefault(); 
    console.log('Datos enviados:', { nombre, correo });
  
    // borra los campos después de ejecutar el evento onSubmit
    setNombre('');
    setCorreo('');
    setmensaje('');
  };

  return (
    <div id="tarjeta">
      <h5>¿Tiene alguna pregunta o recomendación?</h5>
      <h2>Contáctenos</h2>

      <form onSubmit={manejarEnvio}>
        <div>
          <label>Nombre:</label>
          <input
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Escriba su nombre."
          />
        </div>
      
        <div>
          <label>E-mail:</label>
          <input
            type="email"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            placeholder="Escriba su correo electrónico."
          />
        </div>

        <div>
          <label>Mensaje:</label>
          <input
            type="text"
            value={mensaje}
            onChange={(e) => setmensaje(e.target.value)}
            placeholder="Escriba aquí su mensaje."
          />
        </div>
        <hr />  
        <button type="submit">Enviar</button>
      </form>
    </div>
  )
}

export default Contacto;