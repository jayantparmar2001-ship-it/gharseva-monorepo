import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { ADMIN_COLORS, SPACING, RADIUS, SHADOW } from '@gharseva/shared';

export default function SupportTab() {
  const [filter, setFilter] = useState('Open'); // 'Open' | 'Resolved' | 'All'
  const [search, setSearch] = useState('');
  const [selectedTicketId, setSelectedTicketId] = useState('TCK-9921');
  const [inputText, setInputText] = useState('');

  // Local state to simulate ticket storage
  const [tickets, setTickets] = useState([
    {
      id: 'TCK-9921',
      user: 'Emma Watson',
      email: 'emma@watson.com',
      subject: 'Double payment charged',
      desc: 'I booked a home cleaning and my card was charged twice. Please refund one payment.',
      status: 'Open',
      priority: 'High',
      updatedAt: '10 min ago',
      messages: [
        { sender: 'user', text: 'Hi, I noticed two charges on my statement for order #441.', time: '10:15 AM' },
        { sender: 'system', text: 'Ticket opened. High priority assigned.', time: '10:16 AM' },
        { sender: 'admin', text: 'Hello Emma, looking into this now. Let me check the gateway response.', time: '10:20 AM' },
        { sender: 'user', text: 'Thank you, please let me know if you need the transaction IDs.', time: '10:22 AM' },
      ],
    },
    {
      id: 'TCK-9912',
      user: 'Brad Pitt',
      email: 'brad@pitt.com',
      subject: 'Provider did not arrive',
      desc: 'The AC technician was scheduled for 2 PM but has not showed up yet.',
      status: 'Open',
      priority: 'Urgent',
      updatedAt: '25 min ago',
      messages: [
        { sender: 'user', text: 'Technician Brad did not show up. What is the status?', time: '2:15 PM' },
      ],
    },
    {
      id: 'TCK-9905',
      user: 'Leonardo DiCaprio',
      email: 'leo@dicaprio.com',
      subject: 'Account registration error',
      desc: 'Unable to register my phone number. Getting error saying already registered.',
      status: 'Resolved',
      priority: 'Low',
      updatedAt: '1 day ago',
      messages: [
        { sender: 'user', text: 'My number is blocked?', time: 'Yesterday' },
        { sender: 'admin', text: 'Fixed. Your number was linked to an old account.', time: 'Yesterday' },
      ],
    },
  ]);

  const selectedTicket = tickets.find((t) => t.id === selectedTicketId);

  const filteredTickets = tickets.filter((t) => {
    const matchesSearch =
      t.id.toLowerCase().includes(search.toLowerCase()) ||
      t.user.toLowerCase().includes(search.toLowerCase()) ||
      t.subject.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === 'All' ||
      (filter === 'Open' && t.status === 'Open') ||
      (filter === 'Resolved' && t.status === 'Resolved');

    return matchesSearch && matchesFilter;
  });

  const handleSendMessage = () => {
    if (!inputText.trim() || !selectedTicket) return;

    const newMessage = {
      sender: 'admin',
      text: inputText.trim(),
      time: 'Just now',
    };

    setTickets(
      tickets.map((t) => {
        if (t.id === selectedTicketId) {
          return {
            ...t,
            updatedAt: 'Just now',
            messages: [...t.messages, newMessage],
          };
        }
        return t;
      })
    );
    setInputText('');
  };

  const handleResolveTicket = () => {
    if (!selectedTicket) return;
    setTickets(
      tickets.map((t) => {
        if (t.id === selectedTicketId) {
          return { ...t, status: 'Resolved' };
        }
        return t;
      })
    );
  };

  const getPriorityColor = (pri) => {
    if (pri === 'Urgent') return '#f43f5e';
    if (pri === 'High') return '#f59e0b';
    return '#64748b';
  };

  return (
    <View style={styles.container}>
      {/* Search and Filters */}
      <View style={styles.filterBar}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search tickets..."
          placeholderTextColor={ADMIN_COLORS.textMuted}
          value={search}
          onChangeText={setSearch}
        />
        <View style={styles.tabsRow}>
          {['Open', 'Resolved', 'All'].map((tb) => (
            <TouchableOpacity
              key={tb}
              style={[styles.tabBtn, filter === tb && styles.tabBtnActive]}
              onPress={() => setFilter(tb)}
            >
              <Text style={[styles.tabText, filter === tb && styles.tabTextActive]}>{tb}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.mainLayout}>
        {/* Ticket List (Left Panel) */}
        <View style={styles.listPanel}>
          <FlatList
            data={filteredTickets}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => {
              const isSelected = item.id === selectedTicketId;
              return (
                <TouchableOpacity
                  style={[styles.ticketItem, isSelected && styles.ticketItemActive]}
                  onPress={() => setSelectedTicketId(item.id)}
                >
                  <View style={styles.ticketHeader}>
                    <Text style={[styles.ticketId, isSelected && { color: ADMIN_COLORS.primary }]}>
                      {item.id}
                    </Text>
                    <View
                      style={[
                        styles.priorityBadge,
                        { borderColor: getPriorityColor(item.priority) + '50' },
                      ]}
                    >
                      <Text style={[styles.priorityText, { color: getPriorityColor(item.priority) }]}>
                        {item.priority}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.ticketSubject} numberOfLines={1}>
                    {item.subject}
                  </Text>
                  <View style={styles.ticketFooter}>
                    <Text style={styles.ticketUser}>{item.user}</Text>
                    <Text style={styles.ticketTime}>{item.updatedAt}</Text>
                  </View>
                </TouchableOpacity>
              );
            }}
            ListEmptyComponent={<Text style={styles.emptyText}>No tickets found</Text>}
          />
        </View>

        {/* Chat Thread (Right Panel) */}
        <View style={styles.chatPanel}>
          {selectedTicket ? (
            <View style={{ flex: 1 }}>
              {/* Chat Header */}
              <View style={styles.chatHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.chatUser}>{selectedTicket.user}</Text>
                  <Text style={styles.chatSubject}>{selectedTicket.subject}</Text>
                </View>
                {selectedTicket.status === 'Open' ? (
                  <TouchableOpacity style={styles.resolveBtn} onPress={handleResolveTicket}>
                    <Text style={styles.resolveText}>Resolve</Text>
                  </TouchableOpacity>
                ) : (
                  <View style={styles.resolvedBadge}>
                    <Text style={styles.resolvedText}>Resolved</Text>
                  </View>
                )}
              </View>

              {/* Message History */}
              <ScrollView
                style={{ flex: 1, padding: SPACING.md }}
                contentContainerStyle={{ paddingBottom: 20 }}
                showsVerticalScrollIndicator={false}
              >
                <View style={styles.descCard}>
                  <Text style={styles.descLabel}>Ticket Description:</Text>
                  <Text style={styles.descText}>{selectedTicket.desc}</Text>
                </View>

                {selectedTicket.messages.map((msg, idx) => {
                  const isAdmin = msg.sender === 'admin';
                  const isSystem = msg.sender === 'system';

                  if (isSystem) {
                    return (
                      <View key={idx} style={styles.systemMsgBox}>
                        <Text style={styles.systemMsgText}>
                          ⚙️ {msg.text} ({msg.time})
                        </Text>
                      </View>
                    );
                  }

                  return (
                    <View
                      key={idx}
                      style={[styles.msgRow, isAdmin ? styles.msgRowAdmin : styles.msgRowUser]}
                    >
                      <View style={[styles.msgBubble, isAdmin ? styles.bubbleAdmin : styles.bubbleUser]}>
                        <Text style={[styles.msgText, isAdmin && { color: '#fff' }]}>{msg.text}</Text>
                        <Text style={[styles.msgTime, isAdmin && { color: '#fff8' }]}>{msg.time}</Text>
                      </View>
                    </View>
                  );
                })}
              </ScrollView>

              {/* Chat Input */}
              {selectedTicket.status === 'Open' && (
                <View style={styles.inputBar}>
                  <TextInput
                    style={styles.chatInput}
                    placeholder="Type message to user..."
                    placeholderTextColor={ADMIN_COLORS.textMuted}
                    value={inputText}
                    onChangeText={setInputText}
                  />
                  <TouchableOpacity style={styles.sendBtn} onPress={handleSendMessage}>
                    <Text style={styles.sendText}>Send</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ) : (
            <View style={styles.chatEmpty}>
              <Text style={{ fontSize: 32, marginBottom: SPACING.sm }}>💬</Text>
              <Text style={styles.emptyText}>Select a ticket to view messages</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: ADMIN_COLORS.bg,
  },
  filterBar: {
    paddingVertical: SPACING.sm,
    gap: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: ADMIN_COLORS.border,
    marginBottom: SPACING.sm,
  },
  searchInput: {
    backgroundColor: ADMIN_COLORS.bgSoft,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
    fontSize: 14,
    color: ADMIN_COLORS.textPrimary,
  },
  tabsRow: {
    flexDirection: 'row',
  },
  tabBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    marginRight: 8,
    backgroundColor: ADMIN_COLORS.bgSoft,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
  },
  tabBtnActive: {
    backgroundColor: ADMIN_COLORS.primaryLight,
    borderColor: ADMIN_COLORS.primary + '30',
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
    color: ADMIN_COLORS.textSecondary,
  },
  tabTextActive: {
    color: ADMIN_COLORS.primary,
  },
  mainLayout: {
    flex: 1,
    flexDirection: 'row',
  },
  listPanel: {
    width: '40%',
    borderRightWidth: 1,
    borderRightColor: ADMIN_COLORS.border,
    paddingRight: SPACING.xs,
  },
  chatPanel: {
    flex: 1,
    backgroundColor: ADMIN_COLORS.bgSoft,
    marginLeft: SPACING.xs,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    overflow: 'hidden',
  },
  ticketItem: {
    padding: SPACING.sm,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border + '50',
    backgroundColor: ADMIN_COLORS.bgCard,
    marginBottom: SPACING.xs,
  },
  ticketItemActive: {
    borderColor: ADMIN_COLORS.primary + '40',
    backgroundColor: ADMIN_COLORS.primaryLight + '20',
  },
  ticketHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  ticketId: {
    fontSize: 12,
    fontWeight: '700',
    color: ADMIN_COLORS.textSecondary,
  },
  priorityBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
  },
  priorityText: {
    fontSize: 8,
    fontWeight: '800',
  },
  ticketSubject: {
    fontSize: 13,
    fontWeight: '700',
    color: ADMIN_COLORS.textPrimary,
    marginBottom: 6,
  },
  ticketFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  ticketUser: {
    fontSize: 11,
    color: ADMIN_COLORS.textSecondary,
  },
  ticketTime: {
    fontSize: 10,
    color: ADMIN_COLORS.textMuted,
  },
  emptyText: {
    textAlign: 'center',
    color: ADMIN_COLORS.textMuted,
    fontSize: 12,
    paddingVertical: 20,
  },
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: ADMIN_COLORS.bgCard,
    borderBottomWidth: 1,
    borderBottomColor: ADMIN_COLORS.border,
  },
  chatUser: {
    fontSize: 14,
    fontWeight: '800',
    color: ADMIN_COLORS.textPrimary,
  },
  chatSubject: {
    fontSize: 11,
    color: ADMIN_COLORS.textSecondary,
    marginTop: 2,
  },
  resolveBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
    backgroundColor: ADMIN_COLORS.accent,
  },
  resolvedBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
    backgroundColor: ADMIN_COLORS.border,
  },
  resolveText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 11,
  },
  resolvedText: {
    color: ADMIN_COLORS.textSecondary,
    fontWeight: '700',
    fontSize: 11,
  },
  descCard: {
    backgroundColor: ADMIN_COLORS.bgCard,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    borderRadius: RADIUS.sm,
    padding: SPACING.sm,
    marginBottom: SPACING.md,
  },
  descLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: ADMIN_COLORS.textSecondary,
    marginBottom: 4,
  },
  descText: {
    fontSize: 12,
    color: ADMIN_COLORS.textPrimary,
  },
  systemMsgBox: {
    alignSelf: 'center',
    backgroundColor: ADMIN_COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    marginVertical: SPACING.sm,
  },
  systemMsgText: {
    fontSize: 10,
    color: ADMIN_COLORS.textSecondary,
  },
  msgRow: {
    flexDirection: 'row',
    marginBottom: SPACING.sm,
  },
  msgRowAdmin: {
    justifyContent: 'flex-end',
  },
  msgRowUser: {
    justifyContent: 'flex-start',
  },
  msgBubble: {
    maxWidth: '80%',
    padding: SPACING.sm,
    borderRadius: RADIUS.sm,
  },
  bubbleAdmin: {
    backgroundColor: ADMIN_COLORS.primary,
    borderTopRightRadius: 0,
  },
  bubbleUser: {
    backgroundColor: ADMIN_COLORS.bgCard,
    borderTopLeftRadius: 0,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
  },
  msgText: {
    fontSize: 13,
    color: ADMIN_COLORS.textPrimary,
  },
  msgTime: {
    fontSize: 9,
    color: ADMIN_COLORS.textSecondary,
    textAlign: 'right',
    marginTop: 4,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.sm,
    backgroundColor: ADMIN_COLORS.bgCard,
    borderTopWidth: 1,
    borderTopColor: ADMIN_COLORS.border,
  },
  chatInput: {
    flex: 1,
    backgroundColor: ADMIN_COLORS.bgSoft,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.sm,
    height: 36,
    fontSize: 13,
    color: ADMIN_COLORS.textPrimary,
  },
  sendBtn: {
    marginLeft: SPACING.sm,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: ADMIN_COLORS.primary,
    borderRadius: RADIUS.sm,
  },
  sendText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
  },
  chatEmpty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
