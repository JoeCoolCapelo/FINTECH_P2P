/**
 * UserAvatar.js — Composant Avatar réutilisable
 * Affiche la photo de profil ou les initiales si pas de photo.
 * Optionnellement affiche un bouton pour changer la photo.
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal,
  TouchableWithoutFeedback,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useUserStore } from '../zustand/userStore';
import { useTheme } from '../context/ThemeContext';
import { useMessage } from '../context/MessageContext';

export default function UserAvatar({ size = 48, showEdit = false, style }) {
  const { theme } = useTheme();
  const { showMessage } = useMessage();
  const user = useUserStore((state) => state.user);
  const photoUri = useUserStore((state) => state.photoUri);
  const updatePhoto = useUserStore((state) => state.updatePhoto);

  const [modalVisible, setModalVisible] = useState(false);

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  const handlePickImage = () => {
    setModalVisible(true);
  };

  const takePhoto = async () => {
    const camStatus = await ImagePicker.requestCameraPermissionsAsync();
    if (camStatus.status !== 'granted') {
      showMessage('Permission refusée', "L'accès à la caméra est requis.", 'warning');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    setModalVisible(false); // Fermer le modal après
    if (!result.canceled) {
      await updatePhoto(result.assets[0].uri);
    }
  };

  const pickFromGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      showMessage('Permission refusée', "Veuillez autoriser l'accès à votre galerie.", 'warning');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    setModalVisible(false); // Fermer le modal après
    if (!result.canceled) {
      await updatePhoto(result.assets[0].uri);
    }
  };

  const removePhoto = () => {
    setModalVisible(false);
    updatePhoto(null);
  };

  const avatarStyle = {
    width: size,
    height: size,
    borderRadius: size / 2,
  };

  return (
    <>
      <TouchableOpacity
        onPress={showEdit ? handlePickImage : null}
        activeOpacity={showEdit ? 0.8 : 1}
        style={[styles.wrap, style]}
      >
        {photoUri ? (
          <Image
            source={{ uri: photoUri }}
            style={[avatarStyle, styles.photo]}
          />
        ) : (
          <LinearGradient
            colors={['#1a73e8', '#0d47a1']}
            style={[avatarStyle, styles.gradientAvatar]}
          >
            <Text style={[styles.initials, { fontSize: size * 0.33 }]}>{initials}</Text>
          </LinearGradient>
        )}

        {/* Bouton édition (crayon) */}
        {showEdit && (
          <View style={[styles.editBadge, { width: size * 0.38, height: size * 0.38, borderRadius: size * 0.19 }]}>
            <Ionicons name="camera" size={size * 0.2} color="#FFF" />
          </View>
        )}
      </TouchableOpacity>

      {/* Modal pour le choix de la source (vrais icônes) */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay} 
          activeOpacity={1} 
          onPress={() => setModalVisible(false)}
        >
          <View style={[styles.modalContent, { backgroundColor: theme.surface }]}>
            <View style={styles.modalHandle} />
            <Text style={[styles.modalTitle, { color: theme.text }]}>Photo de profil</Text>

            <TouchableOpacity style={styles.optionRow} onPress={takePhoto}>
              <View style={[styles.iconBox, { backgroundColor: '#1a73e815' }]}>
                <Ionicons name="camera-outline" size={24} color="#1a73e8" />
              </View>
              <Text style={[styles.optionText, { color: theme.text }]}>Prendre une photo</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.optionRow} onPress={pickFromGallery}>
              <View style={[styles.iconBox, { backgroundColor: '#4CAF5015' }]}>
                <Ionicons name="image-outline" size={24} color="#4CAF50" />
              </View>
              <Text style={[styles.optionText, { color: theme.text }]}>Choisir depuis la galerie</Text>
            </TouchableOpacity>

            {photoUri && (
              <TouchableOpacity style={styles.optionRow} onPress={removePhoto}>
                <View style={[styles.iconBox, { backgroundColor: '#F4433615' }]}>
                  <Ionicons name="trash-outline" size={24} color="#F44336" />
                </View>
                <Text style={[styles.optionText, { color: '#F44336' }]}>Supprimer la photo</Text>
              </TouchableOpacity>
            )}

          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'relative',
  },
  photo: {
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  gradientAvatar: {
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  initials: {
    color: '#FFFFFF',
    fontFamily: 'Poppins_800ExtraBold',
  },
  editBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#1a73e8',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },

  /* Modal Styles */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  modalHandle: {
    width: 40,
    height: 5,
    backgroundColor: 'rgba(150,150,150,0.3)',
    borderRadius: 5,
    alignSelf: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 18,
    marginBottom: 20,
    textAlign: 'center',
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  optionText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 15,
  },
});
