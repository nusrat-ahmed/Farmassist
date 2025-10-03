import React, { useState } from 'react';
import { View, Text, TextInput, Button, FlatList, StyleSheet } from 'react-native';
import axios from 'axios';
import { OPENAI_API_KEY } from "@env";
console.log("Loaded API Key:", OPENAI_API_KEY);

const ChatScreen = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');

  const sendMessage = async () => {
    if (input.trim() === '') return;

    setMessages(prev => [...prev, { text: input, fromUser: true }]);
    setInput('');

    try {
      const response = await axios.post(
        'https://api.openai.com/v1/chat/completions',
        {
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: "You are a multilingual assistant. Reply in the same language the user uses. Support Bangla, English, Urdu." },
            { role: "user", content: input }
          ],
        },
        {
          headers: {
            'Authorization': `Bearer ${OPENAI_API_KEY}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const aiMessage = response.data.choices[0].message.content;
      setMessages(prev => [...prev, { text: aiMessage, fromUser: false }]);
    } catch (error) {
      setMessages(prev => [...prev, { text: "AI: Something went wrong.", fromUser: false }]);
      console.error(error);
    }
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={messages}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item }) => (
          <Text style={[styles.message, { color: item.fromUser ? 'blue' : 'green' }]}>
            {item.text}
          </Text>
        )}
      />
      <TextInput
        style={styles.input}
        value={input}
        onChangeText={setInput}
        placeholder="Type a message..."
      />
      <Button title="Send" onPress={sendMessage} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 10 },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 8, marginVertical: 10, borderRadius: 5 },
  message: { marginVertical: 5, fontSize: 16 }
});

export default ChatScreen;

