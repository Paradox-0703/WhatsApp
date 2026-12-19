import Navbar from './Navbar';
import UserList from './Userlist';

const Sidebar = ({ user, users, selectedUser, loading, onLogout, onSelectUser }) => (
    <aside className="flex w-80 shrink-0 flex-col border-r border-white/5 bg-linear-to-b from-slate-900 to-slate-950 text-slate-100">
        <Navbar user={user} onLogout={onLogout} />
        <UserList
            users={users}
            selectedUserId={selectedUser?._id}
            loading={loading}
            onSelectUser={onSelectUser}
        />
    </aside>
);

export default Sidebar;