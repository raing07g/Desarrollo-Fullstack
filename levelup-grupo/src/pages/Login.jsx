import { useState } from 'react';
import { iniciarSesion } from '../services/authService';

export default function Login({ onLogin, setPage }) {
    const [correo, setCorreo] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [procesando, setProcesando] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (procesando) return;

        setError('');
        setProcesando(true);

        try {
            const datos = await iniciarSesion({ correo, password });
            setPassword('');
            onLogin(datos);
        } catch (error) {
            setError(error.message);
        } finally {
            setProcesando(false);
        }
    };

    return (
        <section className="formulario">
            <h1>INICIAR SESIÓN</h1>

            {error && <p role="alert">{error}</p>}

            <form onSubmit={handleSubmit}>
                <label htmlFor="login-correo">Correo</label>
                <input
                    id="login-correo"
                    type="email"
                    autoComplete="username"
                    required
                    value={correo}
                    onChange={e => setCorreo(e.target.value)}
                />

                <label htmlFor="login-password">Contraseña</label>
                <input
                    id="login-password"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                />

                <button type="submit" disabled={procesando}>
                    {procesando ? 'Ingresando...' : 'Ingresar'}
                </button>
            </form>
            <p>
                ¿No tienes cuenta?
                <button
                    type="button"
                    className="btn btn-link"
                    onClick={() => setPage('registro')}
                >
                    Regístrate
                </button>
            </p>
        </section>
    );
}