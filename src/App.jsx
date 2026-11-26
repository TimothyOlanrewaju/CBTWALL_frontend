import { BrowserRouter } from 'react-router-dom';

import AuthProvider from './auth/AuthProvider';
import ToastProvider from './components/toast/ToastProvider';
import AppRoutes from './routes/AppRoutes';

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <ToastProvider>
                    <AppRoutes />
                </ToastProvider>
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;
