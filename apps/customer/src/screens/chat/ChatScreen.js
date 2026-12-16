import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, TextInput,
  TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform,
} from 'react-native';
import { COLORS, SPACING, RADIUS, SHADOW, API_BASE_URL } from '@gharseva/shared';

export default function ChatScreen({ navigation }) {
  const [messages, setMessages] = useState([
    { id: '1', text: "Hi! I'm your GharSeva AI Assistant. How can I help you today?", isBot: true }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollViewRef = useRef(null);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userText = input.trim();
    setInput('');
    const userMsg = { id: Date.now().toString(), text: userText, isBot: false };
    
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/public/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userText }),
      });
      
      const data = await response.json();
      
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        text: data.response || "Sorry, I couldn't understand that.",
        isBot: true,
        action: data.action,
        payload: data.payload,
      }]);


    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        text: "I'm having trouble connecting right now. Please try again later.",
        isBot: true,
      }]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Scroll to bottom when messages change
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages]);

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <View style={styles.headerAvatar}>
            <Text style={{ fontSize: 20 }}>🤖</Text>
          </View>
          <View>
            <Text style={styles.headerTitle}>AI Assistant</Text>
            <Text style={styles.headerSub}>Always online</Text>
          </View>
        </View>

        {/* Chat Area */}
        <ScrollView 
          ref={scrollViewRef}
          style={styles.chatArea} 
          contentContainerStyle={{ padding: SPACING.md, paddingBottom: SPACING.xl }}
        >
          {messages.map(msg => (
            <View key={msg.id} style={[styles.msgRow, msg.isBot ? styles.msgRowBot : styles.msgRowUser]}>
              {msg.isBot && <Text style={styles.botEmoji}>🤖</Text>}
              <View style={{ flex: 1 }}>
                <View style={[styles.msgBubble, msg.isBot ? styles.botBubble : styles.userBubble]}>
                  <Text style={[styles.msgText, msg.isBot ? styles.botText : styles.userText]}>
                    {msg.text}
                  </Text>
                </View>
                {msg.action === 'SHOW_SERVICES' && msg.payload && (
                  <View style={styles.serviceButtonsContainer}>
                    {msg.payload.map((service, index) => (
                      <TouchableOpacity 
                        key={index} 
                        style={styles.serviceButton}
                        onPress={() => navigation.navigate('ServiceOptions', { categoryId: service.id })}
                      >
                        <Text style={styles.serviceButtonText}>{service.name}</Text>
                      </TouchableOpacity>
                    ))}
                    <TouchableOpacity 
                      style={[styles.serviceButton, styles.viewAllButton]}
                      onPress={() => navigation.navigate('MainTabs', { screen: 'Home' })}
                    >
                      <Text style={styles.viewAllButtonText}>View All Services</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            </View>
          ))}
          
          {loading && (
            <View style={[styles.msgRow, styles.msgRowBot]}>
              <Text style={styles.botEmoji}>🤖</Text>
              <View style={[styles.msgBubble, styles.botBubble, { paddingVertical: 12 }]}>
                <Text style={styles.loadingText}>Typing...</Text>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Input Area */}
        <View style={styles.inputArea}>
          <TextInput
            style={styles.input}
            placeholder="Ask about our services..."
            placeholderTextColor={COLORS.textMuted}
            value={input}
            onChangeText={setInput}
            onSubmitEditing={sendMessage}
            returnKeyType="send"
          />
          <TouchableOpacity 
            style={[styles.sendBtn, !input.trim() && { backgroundColor: COLORS.border }]} 
            onPress={sendMessage}
            disabled={!input.trim() || loading}
          >
            <Text style={{ color: '#fff', fontWeight: '800' }}>↑</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: 'row', alignItems: 'center', padding: SPACING.md,
    borderBottomWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.bg,
  },
  backBtn: { padding: 4, marginRight: 8 },
  backIcon: { fontSize: 24, fontWeight: '700', color: COLORS.textPrimary },
  headerAvatar: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.primaryLight,
    justifyContent: 'center', alignItems: 'center', marginRight: 10,
  },
  headerTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary },
  headerSub: { fontSize: 12, color: COLORS.primary, fontWeight: '600' },
  chatArea: { flex: 1, backgroundColor: COLORS.bgSoft },
  msgRow: { flexDirection: 'row', marginBottom: 16, maxWidth: '85%' },
  msgRowBot: { alignSelf: 'flex-start' },
  msgRowUser: { alignSelf: 'flex-end' },
  botEmoji: { fontSize: 20, marginRight: 8, marginTop: 4 },
  msgBubble: { paddingHorizontal: 16, paddingVertical: 12, borderRadius: 20 },
  botBubble: { backgroundColor: COLORS.bg, borderWidth: 1, borderColor: COLORS.border, borderTopLeftRadius: 4, ...SHADOW.sm },
  userBubble: { backgroundColor: COLORS.primary, borderTopRightRadius: 4, ...SHADOW.sm },
  msgText: { fontSize: 15, lineHeight: 22 },
  botText: { color: COLORS.textPrimary },
  userText: { color: '#fff', fontWeight: '500' },
  serviceButtonsContainer: { marginTop: 8, gap: 8 },
  serviceButton: {
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignItems: 'center',
    marginTop: 6,
  },
  serviceButtonText: { color: COLORS.primary, fontWeight: '600', fontSize: 14 },
  viewAllButton: { backgroundColor: COLORS.primary },
  viewAllButtonText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  loadingText: { color: COLORS.textMuted, fontSize: 14, fontStyle: 'italic' },
  inputArea: {
    flexDirection: 'row', alignItems: 'center', padding: SPACING.md,
    backgroundColor: COLORS.bg, borderTopWidth: 1, borderColor: COLORS.border,
  },
  input: {
    flex: 1, backgroundColor: COLORS.bgSoft, borderRadius: RADIUS.full,
    paddingHorizontal: 16, paddingVertical: 12, fontSize: 15,
    color: COLORS.textPrimary, borderWidth: 1, borderColor: COLORS.border,
    marginRight: 10,
  },
  sendBtn: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.primary,
    justifyContent: 'center', alignItems: 'center',
  },
});
