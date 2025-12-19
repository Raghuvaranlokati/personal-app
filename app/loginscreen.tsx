import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { signInWithEmailAndPassword } from 'firebase/auth';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { auth } from '../lib/firebase';

export default function LoginScreen() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        setLoading(true);
        try {
            await signInWithEmailAndPassword(auth, email, password);
            router.replace('/home');
        } catch (error: any) {
            Alert.alert('Login Failed', error.message || 'Unexpected error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <LinearGradient
            colors={['#0f1724', '#081326', '#06202a']}
            style={styles.gradient}
        >
            <SafeAreaView style={{ flex: 1 }}>
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                    style={{ flex: 1 }}
                >
                    <ScrollView
                        contentContainerStyle={styles.scroll}
                        keyboardShouldPersistTaps="handled"
                        showsVerticalScrollIndicator={false}
                    >
                        {/* Header */}
                        <View style={styles.header}>
                            <View style={styles.logoContainer}>
                                {/* Replace with your logo if available */}
                                <Image
                                    source={{
                                        uri: 'https://images.unsplash.com/photo-1544085311-9f5b7f6f3d8a?auto=format&fit=crop&w=200&q=60',
                                    }}
                                    style={styles.logo}
                                />
                            </View>
                            <Text style={styles.title}>Welcome Back</Text>
                            <Text style={styles.subtitle}>Sign in to continue</Text>
                        </View>

                        {/* Glass Card */}
                        <View style={styles.cardWrapper}>
                            <BlurView intensity={80} tint="dark" style={styles.card}>
                                {/* Inputs */}
                                <View style={styles.inputBox}>
                                    <Ionicons name="mail-outline" size={20} color="#cbd5e1" />
                                    <TextInput
                                        placeholder="Email"
                                        placeholderTextColor="#94a3b8"
                                        style={styles.input}
                                        value={email}
                                        onChangeText={setEmail}
                                        autoCapitalize="none"
                                        keyboardType="email-address"
                                        textContentType="emailAddress"
                                        autoComplete="email"
                                        returnKeyType="next"
                                    />
                                </View>

                                <View style={styles.inputBox}>
                                    <Ionicons name="lock-closed-outline" size={20} color="#cbd5e1" />
                                    <TextInput
                                        placeholder="Password"
                                        placeholderTextColor="#94a3b8"
                                        style={styles.input}
                                        value={password}
                                        onChangeText={setPassword}
                                        secureTextEntry={!showPassword}
                                        textContentType="password"
                                        autoComplete="password"
                                        returnKeyType="done"
                                    />
                                    <TouchableOpacity
                                        onPress={() => setShowPassword(!showPassword)}
                                        style={styles.eyeButton}
                                        accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                                    >
                                        <Ionicons
                                            name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                                            size={20}
                                            color="#cbd5e1"
                                        />
                                    </TouchableOpacity>
                                </View>

                                {/* Login Button */}
                                <TouchableOpacity
                                    style={styles.button}
                                    onPress={handleLogin}
                                    disabled={loading}
                                    activeOpacity={0.85}
                                >
                                    <LinearGradient
                                        colors={['#00e0ff', '#3abff8']}
                                        start={[0, 0]}
                                        end={[1, 0]}
                                        style={styles.buttonGradient}
                                    >
                                        {loading ? (
                                            <ActivityIndicator color="#003" />
                                        ) : (
                                            <Text style={styles.buttonText}>Sign In</Text>
                                        )}
                                    </LinearGradient>
                                </TouchableOpacity>

                                {/* Forgot */}
                                <TouchableOpacity
                                    style={styles.forgot}
                                    onPress={() => router.push('/forgotscreen')}
                                >
                                    <Text style={styles.forgotText}>Forgot Password?</Text>
                                </TouchableOpacity>
                            </BlurView>
                        </View>

                        {/* Footer */}
                        <Text style={styles.footer}>
                            By continuing you agree to our Terms & Privacy
                        </Text>
                    </ScrollView>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    gradient: {
        flex: 1,
    },
    scroll: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 24,
    },
    header: {
        alignItems: 'center',
        marginBottom: 28,
    },
    logoContainer: {
        width: 86,
        height: 86,
        borderRadius: 22,
        overflow: 'hidden',
        marginBottom: 14,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.08)',
        shadowColor: '#00e0ff',
        shadowOpacity: 0.12,
        shadowRadius: 12,
    },
    logo: {
        width: '100%',
        height: '100%',
    },
    title: {
        fontSize: 30,
        fontWeight: '800',
        color: '#e6f7ff',
        letterSpacing: 0.3,
    },
    subtitle: {
        fontSize: 14,
        color: '#9fb7c9',
        marginTop: 6,
    },
    cardWrapper: {
        marginHorizontal: 6,
    },
    card: {
        borderRadius: 18,
        padding: 20,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.06)',
        backgroundColor: 'rgba(12,20,28,0.28)',
    },
    inputBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.03)',
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 12,
        marginBottom: 14,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.03)',
    },
    input: {
        flex: 1,
        marginLeft: 10,
        color: '#e6f7ff',
        fontSize: 16,
        paddingVertical: 0,
    },
    eyeButton: {
        paddingLeft: 8,
    },
    button: {
        marginTop: 6,
        borderRadius: 14,
        overflow: 'hidden',
        shadowColor: '#00e0ff',
        shadowOpacity: 0.18,
        shadowRadius: 18,
    },
    buttonGradient: {
        paddingVertical: 14,
        alignItems: 'center',
        borderRadius: 14,
    },
    buttonText: {
        color: '#012',
        fontSize: 16,
        fontWeight: '800',
    },
    forgot: {
        marginTop: 14,
        alignItems: 'center',
    },
    forgotText: {
        color: '#9ae6ff',
        fontSize: 13,
    },
    footer: {
        marginTop: 30,
        textAlign: 'center',
        fontSize: 12,
        color: '#7b98a8',
    },
});
