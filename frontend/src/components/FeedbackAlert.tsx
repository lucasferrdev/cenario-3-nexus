interface FeedbackAlertProps {
  type: "error" | "success";
  message: string;
}

export default function FeedbackAlert({
  type,
  message,
}: FeedbackAlertProps) {
  return (
    <div
      className={`alert alert--${type}`}
      role={type === "error" ? "alert" : "status"}
    >
      {message}
    </div>
  );
}
