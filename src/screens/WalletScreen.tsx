import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Dimensions } from 'react-native';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Credential } from '../types';

const { width } = Dimensions.get('window');

const mockCredentials = [
  {
    id: '1',
    type: 'ID Digital',
    issuer: 'Gobierno de México',
    number: '••• 1234',
    status: 'Válida',
    color: '#007AFF',
    gradient: ['#4A90E2', '#007AFF']
  },
  {
    id: '2',
    type: 'Licencia de Conducir',
    issuer: 'DGT',
    number: '••• 5678',
    status: 'Válida',
    color: '#34C759',
    gradient: ['#5AC8FA', '#34C759']
  },
  {
    id: '3',
    type: 'Membresía WeWork',
    issuer: 'WeWork',
    number: '••• 9012',
    status: 'Activa',
    color: '#FF9500',
    gradient: ['#FFCC02', '#FF9500']
  },
  {
    id: '4',
    type: 'Certificado Médico',
    issuer: 'Hospital Central',
    number: '••• 3456',
    status: 'Pendiente',
    color: '#FF3B30',
    gradient: ['#FF6B6B', '#FF3B30']
  }
];

const mockVerifications = [
  {
    id: '1',
    credential: 'ID Digital',
    verifier: 'TARMAC',
    location: 'Aeropuerto CDMX',
    date: '2024-01-15',
    status: 'Verificada',
    icon: '✈️'
  },
  {
    id: '2',
    credential: 'Licencia de Conducir',
    verifier: 'Aduana México',
    location: 'Frontera Tijuana',
    date: '2024-01-14',
    status: 'Verificada',
    icon: '🚗'
  },
  {
    id: '3',
    credential: 'Membresía WeWork',
    verifier: 'WeWork',
    location: 'Polanco, CDMX',
    date: '2024-01-13',
    status: 'Verificada',
    icon: '🏢'
  },
  {
    id: '4',
    credential: 'Certificado Médico',
    verifier: 'Hospital Central',
    location: 'CDMX',
    date: '2024-01-12',
    status: 'Pendiente',
    icon: '🏥'
  }
];

export const WalletScreen: React.FC = () => {
  const [credentials] = useState(mockCredentials);
  const [verifications] = useState(mockVerifications);
  const [selectedCredential, setSelectedCredential] = useState(0);

  const handleAddCredential = () => {
    Alert.alert('Agregar Credencial', 'Funcionalidad de agregar credencial');
  };

  const handleViewCredential = (credential: Credential) => {
    console.log('Ver credencial:', credential);
  };

  const handleCredentialPress = (index: number) => {
    setSelectedCredential(index);
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.menuButton}>
          <Text style={styles.menuIcon}>☰</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Credenciales & Verificaciones</Text>
        <View style={styles.profileContainer}>
          <View style={styles.profileImage}>
            <Text style={styles.profileText}>👩</Text>
          </View>
          <View style={styles.notificationBadge}>
            <Text style={styles.notificationText}>3</Text>
          </View>
        </View>
      </View>

      {/* Credentials Overview */}
      <View style={styles.balanceSection}>
        <View style={styles.balanceCard}>
          <View style={styles.balanceItem}>
            <Text style={styles.balanceLabel}>• Credenciales Válidas</Text>
            <Text style={styles.balanceAmount}>{credentials.filter(c => c.status === 'Válida' || c.status === 'Activa').length}</Text>
          </View>
        </View>
        <View style={styles.balanceCard}>
          <View style={styles.balanceItem}>
            <Text style={styles.balanceLabel}>• Verificaciones Hoy</Text>
            <Text style={styles.balanceAmount}>{verifications.filter(v => v.status === 'Verificada').length}</Text>
          </View>
        </View>
      </View>

      {/* Credentials Stack */}
      <View style={styles.cardsSection}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.cardsContainer}
        >
          {credentials.map((credential, index) => (
            <TouchableOpacity
              key={credential.id}
              onPress={() => handleCredentialPress(index)}
              style={[
                styles.card,
                { 
                  backgroundColor: credential.color,
                  transform: [{ translateY: index * 8 }],
                  zIndex: credentials.length - index
                }
              ]}
            >
              <View style={styles.cardHeader}>
                <Text style={styles.cardType}>{credential.type}</Text>
                <Text style={styles.cardNumber}>{credential.number}</Text>
              </View>
              <View style={styles.cardBody}>
                <Text style={styles.cardBalance}>{credential.issuer}</Text>
                <Text style={styles.cardCurrency}>{credential.status}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Verifications */}
      <View style={styles.transactionsSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Verificaciones Recientes</Text>
          <TouchableOpacity>
            <Text style={styles.dropdownText}>Hoy ⌄</Text>
          </TouchableOpacity>
        </View>

        {verifications.map((verification) => (
          <View key={verification.id} style={styles.transactionItem}>
            <Text style={styles.transactionIcon}>{verification.icon}</Text>
            <View style={styles.transactionInfo}>
              <Text style={styles.transactionTitle}>{verification.credential}</Text>
              <Text style={styles.transactionSubtitle}>{verification.verifier} • {verification.location}</Text>
              <Text style={styles.transactionDate}>{verification.date}</Text>
            </View>
            <View style={styles.statusContainer}>
              <Text style={[
                styles.transactionAmount,
                { color: verification.status === 'Verificada' ? '#34C759' : '#FF9500' }
              ]}>
                {verification.status}
              </Text>
            </View>
          </View>
        ))}
      </View>

      {/* Add Credential Button */}
      <View style={styles.addCredentialSection}>
        <Button
          title="Agregar Nueva Credencial"
          onPress={handleAddCredential}
          variant="primary"
          style={styles.addCredentialButton}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#F5F5F5',
  },
  menuButton: {
    padding: 8,
  },
  menuIcon: {
    fontSize: 20,
    color: '#333',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  profileContainer: {
    position: 'relative',
  },
  profileImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E0E0E0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileText: {
    fontSize: 20,
  },
  notificationBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FF6B35',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  balanceSection: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  balanceCard: {
    flex: 1,
    backgroundColor: 'white',
    marginHorizontal: 5,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  balanceItem: {
    alignItems: 'center',
  },
  balanceLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  balanceAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  cardsSection: {
    marginBottom: 30,
  },
  cardsContainer: {
    paddingHorizontal: 20,
  },
  card: {
    width: width * 0.8,
    height: 200,
    marginRight: 15,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  cardType: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  cardNumber: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
  },
  cardBody: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  cardBalance: {
    color: 'white',
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  cardCurrency: {
    color: 'white',
    fontSize: 16,
    opacity: 0.8,
  },
  transactionsSection: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  dropdownText: {
    fontSize: 16,
    color: '#666',
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  transactionIcon: {
    fontSize: 24,
    marginRight: 16,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionTitle: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
    marginBottom: 4,
  },
  transactionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  transactionDate: {
    fontSize: 12,
    color: '#999',
  },
  statusContainer: {
    alignItems: 'flex-end',
  },
  transactionAmount: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  addCredentialSection: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  addCredentialButton: {
    marginTop: 20,
  },
});