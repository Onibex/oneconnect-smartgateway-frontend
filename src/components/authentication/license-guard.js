import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import PropTypes from 'prop-types';

export const AdminGuard = (props) => {
  const { children } = props;
  const router = useRouter();
  const userRole = sessionStorage.getItem("role");
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (!router.isReady) {
      return;
    }
    if (userRole !== 'ROLE_ADMIN') {
      localStorage.setItem("idUser", null)
      router.push({
        pathname: '/dashboard',
        query: { returnUrl: router.asPath }
      });
    } else {
      setChecked(true);
    }
  },

    [router.isReady]);

  if (!checked) {
    return null;
  }

  return <>{children}</>;
};

AdminGuard.propTypes = {
  children: PropTypes.node
};
