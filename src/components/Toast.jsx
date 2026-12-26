import { useStore } from '../context/StoreContext.jsx';

export default function Toast() {
  const { toastMessage, toastVisible } = useStore();

  return (
    <div
      className={`toast${toastVisible ? ' show' : ''}`}
      id="toast"
      role="status"
      aria-live="polite"
    >
      {toastMessage}
    </div>
  );
}
