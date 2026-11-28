import Link from "next/link";
import { Button } from "@jiayou/ui/button";
import { supabaseServer } from "@/platform/supabase";
import { accountAction } from "./actions";

const messages: Record<string, string> = {
  check_mail: "Nếu địa chỉ email đủ điều kiện, bạn sẽ nhận được hướng dẫn. Hãy kiểm tra hộp thư.",
  login_failed: "Không đăng nhập được. Kiểm tra email, mật khẩu và xác thực email.",
  password: "Hãy dùng mật khẩu từ 8 đến 72 ký tự.",
  updated: "Đã cập nhật mật khẩu.",
  update_failed: "Chưa cập nhật được mật khẩu. Hãy mở liên kết khôi phục mới hoặc thử mật khẩu khác.",
  logout_failed: "Chưa đăng xuất được. Hãy thử lại khi có kết nối.",
  invalid_link: "Liên kết không còn hiệu lực. Hãy yêu cầu email mới.",
  unavailable: "Tài khoản local chưa được cấu hình.",
};

export default async function Account({ searchParams }: {
  searchParams: Promise<{ mode?: string; status?: string }>;
}) {
  const { mode, status } = await searchParams;
  const message = status && Object.hasOwn(messages, status) ? messages[status] : null;
  const client = await supabaseServer();
  const user = client ? (await client.auth.getUser()).data.user : null;
  const isPassword = mode === "password" && !!user;
  const isRecover = mode === "recover";
  const isRegister = mode === "register";
  const title = isPassword ? "Đặt mật khẩu mới" : user ? "Tài khoản" :
    isRecover ? "Khôi phục mật khẩu" : isRegister ? "Đăng ký" : "Đăng nhập";

  return (
    <section className="account">
      <h1>{title}</h1>
      <div className="card">
        {message && <p role="status">{message}</p>}
        {!client ? <p>Bạn có thể học thử ngay. Tài khoản mở khi Supabase local sẵn sàng.</p> :
          user && !isPassword ? (
            <>
              <p>{user.email}</p>
              <p>Nếu vừa học khi mất mạng, hãy đồng bộ ở màn Hôm nay trước khi đăng xuất.</p>
              <form action={accountAction}>
                <Button type="submit" name="intent" value="logout">Đăng xuất</Button>
              </form>
            </>
          ) : (
            <form action={accountAction}>
              {!isPassword && <label>Email<input type="email" name="email" autoComplete="email" maxLength={254} required /></label>}
              {!isRecover && <label>Mật khẩu<input type="password" name="password"
                autoComplete={isPassword || isRegister ? "new-password" : "current-password"}
                minLength={isPassword || isRegister ? 8 : undefined} maxLength={72} required /></label>}
              <Button type="submit" name="intent" value={isPassword ? "password" : isRecover ? "recover" : isRegister ? "register" : "login"}>
                {isRecover ? "Gửi email khôi phục" : title}
              </Button>
            </form>
          )}
        <p className="account-actions">
          {client && !user && <><Link href="/tai-khoan">Đăng nhập</Link>
            <Link href="/tai-khoan?mode=register">Đăng ký</Link>
            <Link href="/tai-khoan?mode=recover">Quên mật khẩu</Link></>}
          <Link href="/">Về Hôm nay</Link>
        </p>
      </div>
    </section>
  );
}
