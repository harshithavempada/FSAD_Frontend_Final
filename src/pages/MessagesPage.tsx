import React, { useEffect, useState } from "react";
import { Sidebar } from "../components/Sidebar";
import { Navbar } from "../components/Navbar";
import { useAuth } from "../context/AuthContext";

export const MessagesPage = () => {
  const { user } = useAuth();

  const [messages, setMessages] = useState<any[]>([]);
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [text, setText] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem("messages");

    if (!stored) {
      const defaultMessages = [
        {
          id: 1,
          sender: "Admin",
          receiver: user?.fullName,
          text: "Welcome to the platform!",
          time: new Date().toISOString(),
        }
      ];

      localStorage.setItem("messages", JSON.stringify(defaultMessages));
      setMessages(defaultMessages);
    } else {
      setMessages(JSON.parse(stored));
    }
  }, [user]);

  const users = Array.from(
    new Set(
      messages.map((m) =>
        m.sender === user?.fullName ? m.receiver : m.sender
      )
    )
  );

  const chat = messages.filter(
    (m) =>
      (m.sender === user?.fullName && m.receiver === selectedUser) ||
      (m.sender === selectedUser && m.receiver === user?.fullName)
  );

  const sendMessage = () => {
    if (!text.trim()) return;

    const newMsg = {
      id: Date.now(),
      sender: user?.fullName,
      receiver: selectedUser,
      text,
      time: new Date().toISOString(),
    };

    const updated = [...messages, newMsg];
    localStorage.setItem("messages", JSON.stringify(updated));
    setMessages(updated);
    setText("");
  };

  return (
    <div className="flex h-screen bg-black text-white">
      <Sidebar role={user?.role || "Researcher"} />

      <div className="flex-1 flex flex-col">
        <Navbar title="Messages" />

        <div className="flex flex-1 overflow-hidden">
          
          {/* Left - Users */}
          <div className="w-1/3 border-r border-slate-800 p-4 overflow-y-auto">
            <h2 className="text-lg mb-4">Chats</h2>
            {users.map((u) => (
              <div
                key={u}
                onClick={() => setSelectedUser(u)}
                className={`p-3 rounded-lg cursor-pointer ${
                  selectedUser === u ? "bg-pink-600" : "bg-slate-800"
                }`}
              >
                {u}
              </div>
            ))}
          </div>

          {/* Right - Chat */}
          <div className="flex-1 flex flex-col p-4">
            {selectedUser ? (
              <>
                <div className="flex-1 overflow-y-auto space-y-2">
                  {chat.map((m) => (
                    <div
                      key={m.id}
                      className={`p-2 rounded-lg max-w-xs ${
                        m.sender === user?.fullName
                          ? "bg-pink-600 ml-auto"
                          : "bg-slate-700"
                      }`}
                    >
                      {m.text}
                    </div>
                  ))}
                </div>

                <div className="flex gap-2 mt-4">
                  <input
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Type message..."
                    className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2"
                  />
                  <button
                    onClick={sendMessage}
                    className="bg-pink-600 px-4 rounded-lg"
                  >
                    Send
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center justify-center h-full text-slate-400">
                Select a chat to start messaging
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};