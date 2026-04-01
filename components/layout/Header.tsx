import { View, Text, StyleSheet, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import LogoRE from '@/components/ui/logoRE';

interface HeaderProps {
    title?: string; 
    userName?: string;
    showGreeting?: boolean;
    height?: number;
    showLogo?: boolean;
}

export default function Header({
    title = "secuREnovation",
    userName,
    showGreeting = false,
    height,
    showLogo = false
}: HeaderProps) {
    return(
        <LinearGradient 
            colors={['#1A73E8', '#8AB4F8']} 
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[
                styles.headerContainer,
                { height: height || (Platform.OS === 'ios' ? 180 : 140) }
            ]}
        >    
            {/* 1. Блок логотипу (зверху) */}
            {showLogo && (
                <View style={styles.logoWrapper}>
                    <LogoRE size={60} color="#FFFFFF" />
                </View>
            )}
            
            {/* 2. Блок тексту (під лого) */}
            <View style={styles.textWrapper}>
                {showGreeting && userName ? (
                    <Text style={styles.greeting}>Вітаємо, {userName}!</Text>
                ) : (
                    <Text style={styles.title}>{title}</Text>
                )}
            </View>
        </LinearGradient>
    )
}

const styles = StyleSheet.create({
    headerContainer: {
        width: '100%',
        paddingTop: Platform.OS === 'ios' ? 50 : 30,
        paddingHorizontal: 25,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
        // Вирівнюємо контент по вертикалі
        justifyContent: 'center', 
    },
    logoWrapper: {
        alignItems: 'center', // Центруємо лого по горизонталі
        marginBottom: 15,
    },
    textWrapper: {
        alignItems: 'center', // Центруємо текст по горизонталі
    },
    title: {
        color: '#FFFFFF',
        fontSize: 26,
        fontWeight: 'bold',
    },
    greeting: {
        color: '#FFFFFF',
        fontSize: 24,
        fontWeight: '600',
    }
});