/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import React from "react";

// Zoho Sales IQ widget code
export default function ZohoSalesIQ(props) {
  const widgetCode = process.env.NEXT_PUBLIC_ZOHO_SALESIQ_ID;
  if (!widgetCode) return null;

  window.$zoho = window.$zoho || {};
  window.$zoho.salesiq = window.$zoho.salesiq || {
    widgetcode: widgetCode,
    values: {},
    ready: function () { },
  };
  const d = document;
  let s;
  s = d.createElement('script');
  s.type = 'text/javascript';
  s.id = 'zsiqscript';
  s.defer = true;
  // s.src = 'https://salesiq.zoho.com/widget';
  s.src = "https://salesiq.zohopublic.com/widget";
  let t;
  t = d.getElementsByTagName('script')[0];
  t.parentNode.insertBefore(s, t);
  return (
    <React.Fragment>
      <div id='zsiqwidget'></div>
    </React.Fragment>
  );
}