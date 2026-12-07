import { Link } from 'react-router';
import buttonStyles from '../Button/Button.module.css';

export default function ButtonLink({ variant = 'primary', className, ...props }) {
  const classes = [buttonStyles.button, buttonStyles[variant], className].filter(Boolean).join(' ');
  return <Link className={classes} {...props} />;
}
