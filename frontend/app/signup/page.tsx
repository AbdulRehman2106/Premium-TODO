import AuthCard from "@/features/auth/components/AuthCard";
import { AuthBackground } from "@/components/three/AuthBackground";

export default function SignupPage() {
  return (
    <>
      <AuthBackground />
      <div className="relative z-10">
        <AuthCard mode="signup" />
      </div>
    </>
  );
}
