import React, { useState, useCallback, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserStore } from '../../store/user';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login, loading } = useUserStore();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      setError('');

      if (!username.trim()) {
        setError('请输入用户名');
        return;
      }
      if (!password) {
        setError('请输入密码');
        return;
      }

      try {
        await login({ username: username.trim(), password });
        navigate('/', { replace: true });
      } catch (err: any) {
        setError(err.message || '登录失败，请重试');
      }
    },
    [username, password, login, navigate]
  );

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>用户登录</h2>
        <form onSubmit={handleSubmit} style={styles.form}>
          {error && <div style={styles.error}>{error}</div>}
          <div style={styles.field}>
            <label style={styles.label}>用户名</label>
            <input
              style={styles.input}
              type="text"
              placeholder="请输入用户名"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={loading}
              autoFocus
            />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>密码</label>
            <input
              style={styles.input}
              type="password"
              placeholder="请输入密码"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
            />
          </div>
          <button type="submit" style={styles.button} disabled={loading}>
            {loading ? '登录中...' : '登 录'}
          </button>
        </form>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    background: '#f0f2f5',
  },
  card: {
    width: 400,
    padding: '40px 32px',
    background: '#fff',
    borderRadius: 8,
    boxShadow: '0 2px 12px rgba(0,0,0,0.1)',
  },
  title: {
    textAlign: 'center',
    marginBottom: 32,
    fontSize: 24,
    fontWeight: 600,
    color: '#333',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  label: {
    fontSize: 14,
    fontWeight: 500,
    color: '#555',
  },
  input: {
    height: 40,
    padding: '0 12px',
    fontSize: 14,
    border: '1px solid #d9d9d9',
    borderRadius: 6,
    outline: 'none',
    transition: 'border-color 0.2s',
  },
  button: {
    height: 44,
    marginTop: 8,
    fontSize: 16,
    fontWeight: 500,
    color: '#fff',
    background: '#1890ff',
    border: 'none',
    borderRadius: 6,
    cursor: 'pointer',
    transition: 'background 0.2s',
  },
  error: {
    padding: '8px 12px',
    fontSize: 13,
    color: '#ff4d4f',
    background: '#fff2f0',
    border: '1px solid #ffccc7',
    borderRadius: 6,
  },
};

export default Login;
