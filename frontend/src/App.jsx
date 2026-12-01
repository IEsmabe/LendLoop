import { useEffect } from "react";
import AuthPage from "./pages/AuthPage";
import VerifyEmailPage from "./pages/VerifyEmailPage";
import ProfilePage from "./pages/ProfilePage";
import DiscoverPage from "./pages/DiscoverPage";
import ItemDetailsPage from "./pages/ItemDetailsPage";
import ListingPage from "./pages/ListingPage";
import BorrowRequestsPage from "./pages/BorrowRequestsPage";
import useNavigation from "./hooks/useNavigation";
import useSession from "./hooks/useSession";
import useItems from "./hooks/useItems";
import useChat from "./hooks/useChat";
import ChatPage from "./pages/ChatPage";

export default function App() {
  const { path, navigate } = useNavigation();
  const {
    session,
    handleLogout,
    handleAuthSubmit,
    handleAuthenticated
  } = useSession(navigate);
  const {
    items,
    itemsLoading,
    itemsError,
    activeItem,
    itemLoading,
    itemError,
    loadItems,
    saveListing,
    borrowItem,
    retryItem
  } = useItems(session, path);

  const chat = useChat(session, path);

  const isVerificationRoute = path === "/verify-email";

  useEffect(() => {
    if (isVerificationRoute) return;

    if (!session && path !== "/") {
      navigate("/");
    } else if (session && (path === "/" || path === "/auth")) {
      navigate("/items");
    }
  }, [path, session, isVerificationRoute, navigate]);

  if (isVerificationRoute) {
    return <VerifyEmailPage onReturn={() => navigate("/")} />;
  }

  if (!session) {
    return <AuthPage onSubmit={handleAuthSubmit} onAuthenticated={handleAuthenticated} />;
  }

  if (path === "/profile") {
    return <ProfilePage user={session.user} onLogout={handleLogout} />;
  }

  if (path === "/requests") {
    return <BorrowRequestsPage navigate={navigate} session={session} onLogout={handleLogout} />;
  }

  if (path === "/messages") {
    return (
      <ChatPage
        session={session}
        navigate={navigate}
        onLogout={handleLogout}
        conversations={chat.conversations}
        messagesByConversation={chat.messagesByConversation}
        loading={chat.loading}
        error={chat.error}
        messagesLoading={chat.messagesLoading}
        messagesError={chat.messagesError}
        sending={chat.sending}
        sendError={chat.sendError}
        onRetry={chat.loadConversations}
        onRetryMessages={chat.retryMessages}
        onSelectConversation={chat.loadMessages}
        onSendMessage={chat.sendMessage}
      />
    );
  }

  if (path === "/items/new") {
    return <ListingPage navigate={navigate} session={session} onLogout={handleLogout} onSave={saveListing} />;
  }

  const detailMatch = path.match(/^\/items\/([^/]+)$/);
  if (detailMatch) {
    return (
      <ItemDetailsPage
        navigate={navigate}
        session={session}
        onLogout={handleLogout}
        item={activeItem}
        loading={itemLoading}
        error={itemError}
        onRetry={retryItem}
        onBorrow={borrowItem}
        onStartChat={(item) => chat.createConversation(item.owner?._id || item.owner, item._id)}
      />
    );
  }

  return (
    <DiscoverPage
      navigate={navigate}
      session={session}
      onLogout={handleLogout}
      items={items}
      loading={itemsLoading}
      error={itemsError}
      onSearch={loadItems}
    />
  );
}
