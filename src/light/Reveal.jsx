import { useOnScreen } from "./hooks";

/** Muncul sekali saat masuk layar. */
export default function Reveal({ as: Tag = "div", delay = 0, className = "", children, ...rest }) {
  const [ref, seen] = useOnScreen({ once: true });
  return <Tag ref={ref} className={`reveal${seen ? " in" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }} {...rest}>{children}</Tag>;
}
