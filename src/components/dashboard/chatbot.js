import React from "react";

// Zoho Sales IQ widget code
export default function ZohoSalesIQ(props) {
  window.$zoho = window.$zoho || {};
  window.$zoho.salesiq = window.$zoho.salesiq || {
    widgetcode: 'siq51cd3e2eb7523258baf8781ae9a91b482d04b60b66012021ac5cc6198e39a08d',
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