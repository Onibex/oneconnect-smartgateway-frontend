/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  es: {
    translation: {
      'UsernameExistsException: User already exists': 'El usuario ya existe.',
    },
  },
  de: {
    translation: {
      'Tu rol': 'Deine Rolle',
      Premium: 'Prämie',
      Inicio: 'Heim',
    },
  },
  en: {
    translation: {
      /** Authentication Module **/
      // Login
      'El idioma se ha cambiado': 'The language has been changed',
      'This field is required': 'This field is required',
      'Correo electrónico o teléfono celular': 'Email or phone number',
      'Contraseña': 'Password',
      'Recordar usuario': 'Remember user',
      '¿Olvidaste tu contraseña?': 'Forgot your password?',
      'Iniciar sesión': 'Login',
      '¿No tienes una cuenta?': 'Don not have an account?',
      'REGÍSTRATE': 'SIGN UP',
      'Debe de ser un email válido': 'Must be a valid email',

      // Toast errors and success
      'Error de conexión. \n Sistema en mantenimiento': 'Connection error. \n System under maintenance',
      'El usuario ingresado no existe': 'The user entered does not exist',
      'El usuario ha sido eliminado. Favor de contactar a Soporte': 'The user has been removed. Please contact Support',
      'El usuario se encuentra Inactivo. Favor de contactar a Soporte': 'The user is not Active. Please contact Support',
      'No se encontró el usuario': 'User not found',
      'Contraseña incorrecta': 'Incorrect password',
      'Se ha enviado un email y SMS con un código de cambio de contraseña': 'An email and SMS have been sent with a password change code',
      'Información modificada correctamente.': 'Data modified successfully.',
      'Ocurrió un error: ': 'An error occurred: ',
      'El código ingresado es incorrecto': 'The code is incorrect',
      'El usuario ya existe con ese Correo Electrónico, Teléfono o RFC.': 'The user already exists with that Email, Telephone or RFC.',
      '¿Está seguro de salir de esta vista?': 'Are you sure to get out of this view?',
      'Se borrará el progreso actual de los datos': 'Current data progress will be cleared',
      'La contraseña ha sido actualizada correctamente': 'The password has been updated successfully',
      'La cuenta no ha sido verificada': 'The account has not been verified',

      // Register
      'Nombre': 'Name',
      'Apellido': 'Last Name',
      'Nombre de la empresa': 'Company Name',
      'País': 'Country',
      'Estado': 'State',
      'Municipio': 'City',
      'Documento de identidad': 'ID',
      'Teléfono celular': 'Phone number',
      'Correo electrónico': 'Email',
      'Confirmar correo electrónico': 'Confirm email',
      'Confirmar contraseña': 'Confirm password',
      'He leído y acepto los': "I've read and accept",
      'Términos y Condiciones': 'Terms and Conditions',
      'He leído y acepto el': "I've read and accept",
      'Aviso de Privacidad': 'Notice of Privacy',
      'Registrarse': 'Sign Up',
      '¿Ya tienes cuenta?': 'Already have an account?',
      'INICIA SESIÓN': 'LOGIN',
      'Buscar país': 'Search country',
      'Sin resultados': 'No results',
      'Los correos deben coincidir': 'Emails must match',
      'Debe contener una minúscula': 'Must contain a lowercase',
      'Debe contener una mayúscula': 'Must contain a capital letter',
      'Debe contener un caracter especial': 'Must contain a special character',
      'Debe contener un número': 'Must contain a number',
      'Contraseñas deben coincidir': 'Passwords must match',
      'Favor de seleccionar': 'Please select',

      // Recovery Password
      'Recuperar contraseña': 'Recovery password',
      'Ingrese su dirección de correo o teléfono y a continuación le enviaremos un correo y SMS de restablecimiento de contraseña': 'Enter your email address or phone number and we will send you a password reset email and SMS',
      'Correo electrónico o teléfono': 'Email or phone number',
      'Enviar código': 'Send data',

      // Password Reset
      'El correo ingresado no está dado de alta en One Connect': 'The email entered is not registered in One Connect',
      'Resetea tu contraseña de la cuenta usando el código proporcionado': 'Reset your account password by using the code sent',
      'Código de verificación': 'Verification code',
      'Confirmación de Contraseña': 'Password verification',
      'Resetear contraseña': 'Reset password',
      '¿Aún no recibes el código?': 'Did you not receive the code?',

      // Verify code
      'Verificar Código': 'Verify Code',
      'Confirma el registro utilizando tu código de verificación': 'Confirm registration using your verification code',
      'Verificar': 'Verify',
      'Porfavor espere': 'Please wait',
      ' segs': ' secs',
      'El código o correo son incorrectos': 'The code or email are incorrect',

      /** Dashboard Module **/
      // Sidebar
      'Menú': 'Menu',
      'Enviar datos': 'Send data',
      '¿Necesitas ayuda?': 'Need help?',
      'Revisa nuestros documentos': 'See our documents',
      'Documentación': 'Documentation',
      'Próximamente': 'Soon',

      // Banner
      'Nuevo': 'New',
      'Mantenimiento programado para ': 'Scheduled maintenance for ',
      'Con el fin de brindarle la mejor experiencia el sistema entrará en mantenimiento': 'In order to provide you with the best experience, the system will go into maintenance',
      'Ocultar Banner': 'Dismiss Banner',

      // Main dashboard
      'Datos': 'Data',
      'Datos de la Nube': 'Cloud Data',
      'Copiar': 'Copy',
      'Número de Particiones': 'Partition Number',
      'Número de Réplicas': 'Replicates number',
      'Periodo de retención de los mensajes': 'Message retention period',
      'dia': 'day',
      'días': 'days',
      'Enviar Datos': 'Send Data',
      'Texto copiado': 'Text copied',
      'El texto se ha copiado al portapapeles': 'The text has been copied to the clipboard',
      'Tu solicitud ha sido enviada correctamente': 'Your request has been sent successfully',
      'El valor debe ser mayor a 0': 'The value must be greater than 0',

      // My account
      'Mi Cuenta': 'My Account',
      'Cerrar sesión': 'Log out',
      'Tus Datos': 'Your Data',
      'Teléfono': 'Phone',
      'Código Postal': 'Postal Code',
      'Cambiar contraseña': 'Change password',
      'Adjuntar Fotografía': 'Attach Photo',
      'Adjuntar': 'Attach',
      'Cancelar': 'Cancel',
      'Actualizar': 'Update',
      'Salir': 'Exit',
      'Nueva Contraseña': 'New Password'
    },
  },
};

i18n.use(initReactI18next).init({
  resources,
  fallbackLng: 'es',
  interpolation: {
    escapeValue: true,
  },
});
