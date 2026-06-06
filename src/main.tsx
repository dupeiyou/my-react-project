import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import 'antd/dist/reset.css'; //引入ant Design的样式重置文件
import './index.css'; //引入全局样式文件
import {TaskProvider} from './context/TaskContext'; //引入TaskContext的Provider组件

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <TaskProvider> 
      <App />
    </TaskProvider>
  </StrictMode>
);
