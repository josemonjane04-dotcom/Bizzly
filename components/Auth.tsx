import React, { useState } from 'react';
import { EyeIcon, EyeOffIcon, BizzlyLogo } from './Icons';

interface AuthProps {
  onLogin: (email: string, pass: string) => void;
  onSignup: (name: string, email: string, pass: string) => void;
  error: string | null;
}

const Auth: React.FC<AuthProps> = ({ onLogin, onSignup, error }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isLogin) {
      onLogin(email, password);
    } else {
      onSignup(name, email, password);
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setName('');
    setEmail('');
    setPassword('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F5F5F5] p-4">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-xl shadow-lg">
        <div className="text-center space-y-4">
            <BizzlyLogo className="h-12 w-auto mx-auto" />
          <h1 className="text-3xl font-bold text-[#333333]">
            {isLogin ? "Iniciar Sessão" : "Criar Conta"}
          </h1>
          <p className="text-sm text-gray-600">
            {isLogin 
              ? "Bem-vindo de volta! Insira os seus dados." 
              : "Crie uma nova conta para começar a gerir o seu negócio."}
          </p>
        </div>
        
        {isLogin && (
            <div className="text-center bg-green-50 border border-green-200 text-green-800 p-3 rounded-md text-sm">
                <p className="font-semibold">Olá! Bem-vindo ao Sistema Bizzly.</p>
                <p>Deseja criar uma conta ou iniciar sessão?</p>
            </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {!isLogin && (
            <div>
              <label htmlFor="name" className="text-sm font-bold text-gray-600 block">Nome</label>
              <input
                id="name"
                name="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full mt-2 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4CAF50]"
                placeholder="Seu nome completo"
              />
            </div>
          )}
          <div>
            <label htmlFor="email" className="text-sm font-bold text-gray-600 block">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full mt-2 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4CAF50]"
              placeholder="seu.email@exemplo.com"
            />
          </div>
          <div>
            <label htmlFor="password" className="text-sm font-bold text-gray-600 block">Palavra-passe</label>
            <div className="relative mt-2">
                <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full p-3 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4CAF50]"
                    placeholder="********"
                />
                <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                    aria-label={showPassword ? "Esconder palavra-passe" : "Mostrar palavra-passe"}
                >
                    {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                </button>
            </div>
          </div>
          
          {error && <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg text-center">{error}</p>}
          
          <div>
            <button
              type="submit"
              className="w-full py-3 px-4 bg-[#4CAF50] hover:bg-[#388E3C] rounded-lg text-white font-bold text-center transition-colors"
            >
              {isLogin ? "Entrar" : "Registar"}
            </button>
          </div>
        </form>
        <p className="text-center text-sm text-gray-600">
          {isLogin ? "Ainda não tem uma conta?" : "Já tem uma conta?"}
          <button onClick={toggleMode} className="font-medium text-[#4CAF50] hover:text-[#388E3C] ml-1">
            {isLogin ? "Crie uma aqui" : "Inicie sessão"}
          </button>
        </p>
      </div>
    </div>
  );
};

export default Auth;