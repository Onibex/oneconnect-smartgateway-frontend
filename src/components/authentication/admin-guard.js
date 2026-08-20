/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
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
