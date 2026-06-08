export default function Spinner({ text = 'Загрузка...', size = 'md' }) {
  const sizeMap = {
    sm: 'spinner--sm',
    md: '',
    lg: 'spinner--lg',
  };
  return (
    <div className={`loading ${sizeMap[size] || ''}`}>
      <span className="spinner" aria-hidden="true" />
      <span>{text}</span>
    </div>
  );
}
