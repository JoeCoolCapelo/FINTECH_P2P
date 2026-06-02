import React, { createContext, useContext, useState } from 'react';
import MessageModal from '../components/MessageModal';

// 1. Création du contexte
const MessageContext = createContext({
  showMessage: () => {},
  showConfirm: () => {},
  hideMessage: () => {},
});

// 2. Hook personnalisé
export const useMessage = () => useContext(MessageContext);

// 3. Provider
export const MessageProvider = ({ children }) => {
  const [modalState, setModalState] = useState({
    visible: false,
    title: '',
    message: '',
    type: 'info', // 'success', 'error', 'warning', 'info'
    buttonText: 'OK',
    isConfirm: false,
    onConfirm: null,
    cancelText: 'Annuler',
  });

  const showMessage = (title, message, type = 'info', buttonText = 'OK') => {
    setModalState({
      visible: true,
      title,
      message,
      type,
      buttonText,
      isConfirm: false,
      onConfirm: null,
      cancelText: 'Annuler',
    });
  };

  const showConfirm = (title, message, type = 'warning', buttonText = 'Oui', onConfirm, cancelText = 'Annuler') => {
    setModalState({
      visible: true,
      title,
      message,
      type,
      buttonText,
      isConfirm: true,
      onConfirm,
      cancelText,
    });
  };

  const hideMessage = () => {
    setModalState((prev) => ({ ...prev, visible: false }));
  };

  return (
    <MessageContext.Provider value={{ showMessage, showConfirm, hideMessage }}>
      {children}
      <MessageModal
        visible={modalState.visible}
        onClose={hideMessage}
        title={modalState.title}
        message={modalState.message}
        type={modalState.type}
        buttonText={modalState.buttonText}
        isConfirm={modalState.isConfirm}
        onConfirm={modalState.onConfirm}
        cancelText={modalState.cancelText}
      />
    </MessageContext.Provider>
  );
};
