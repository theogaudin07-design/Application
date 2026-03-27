/**
 * ErrorBoundary - Messages clairs, bouton de réessai, accessibilité
 */
import React, { Component, ErrorInfo, ReactNode } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Button } from './Button';
import { typography } from '../theme/typography';
import { spacing } from '../theme/designTokens';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError && this.props.fallback) {
      return this.props.fallback;
    }
    if (this.state.hasError) {
      return (
        <View style={styles.container} accessibilityLabel="Erreur">
          <Text style={styles.icon}>⚠️</Text>
          <Text style={styles.title}>Une erreur s'est produite</Text>
          <Text style={styles.message}>{this.state.error?.message ?? 'Erreur inattendue'}</Text>
          <Button
            title="Réessayer"
            onPress={() => this.setState({ hasError: false })}
            variant="primary"
            style={styles.btn}
          />
        </View>
      );
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xxl,
    backgroundColor: '#F8FAFC',
  },
  icon: { fontSize: 48, marginBottom: spacing.md },
  title: { fontSize: 18, fontFamily: typography.fontFamily.semiBold, marginBottom: spacing.sm },
  message: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: spacing.lg,
    fontFamily: typography.fontFamily.regular,
  },
  btn: { minWidth: 160 },
});
