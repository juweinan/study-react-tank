import { App, Button, Modal } from 'antd';
import { PoweroffOutlined } from '@ant-design/icons';
import { useAuthStore } from '~/stores';
import { useNavigate } from 'react-router';

export function Logout() {
  const { logout } = useAuthStore();
  const navigate = useNavigate();

  const { modal } = App.useApp();

  const onLogout = async () => {
    const confirmd = await modal.confirm({
      title: '退出登录',
      content: '确定要退出当前账号吗？',
      okText: '确定',
      cancelText: '取消',
    });
    if (!confirmd) return;
    logout();
    navigate('/login');
  };

  return (
    <div className='fixed right-10 bottom-10'>
      <Button shape='circle' size='large' icon={<PoweroffOutlined />} onClick={onLogout}></Button>
    </div>
  );
}
