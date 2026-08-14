import toast from "react-hot-toast";

export const handleLogout = (props) => {
    try {
        const interval_id = window.setInterval(function () { }, Number.MAX_SAFE_INTEGER);
        for (let i = 1; i < interval_id; i++) {
            window.clearInterval(i);
        }
        sessionStorage.clear();
        if (localStorage.getItem('rememberUser') == 'true') {
            var email = localStorage.getItem('email');
            var password = localStorage.getItem('password');
            var rememberUser = localStorage.getItem('rememberUser');
            localStorage.clear();
            localStorage.setItem('email', email)
            localStorage.setItem('password', password)
            localStorage.setItem('rememberUser', rememberUser)
        } else {
            localStorage.clear()
        }

        localStorage.setItem('idUser', null);
        if (localStorage.getItem('showAs') !== 'null') {
            localStorage.setItem('showAs', 1);
        }
    } catch (err) {
        toast.error(('An error occurred: ') + err);
    }
};

