import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from '@/components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Globe,
  Copy,
  QrCode,
  Settings,
  Lock,
  ChevronRight,
  Check,
  AlertCircle,
  Link2,
  ChevronLeft,
} from 'lucide-react';
import { cn } from '@/lib/utils';

// ✅ 分享范围只包含「开启状态下」的两种选项
type ShareScope = 'space_all' | 'public_all';
type PasswordStatus = 'none' | 'set';
type PanelView = 'main' | 'scope' | 'password';

export function SharePanel({ documentId }: { documentId: string }) {
  const [shareLink] = useState('https://doing-ai.yuque.com/or...');
  const [isCopied, setIsCopied] = useState(false);

  // ✅ 两个独立维度：开关 + 范围
  const [isPublicShare, setIsPublicShare] = useState(true);
  const [shareScope, setShareScope] = useState<ShareScope>('space_all');

  const [passwordStatus, setPasswordStatus] = useState<PasswordStatus>('none');
  const [passwordValue, setPasswordValue] = useState('');
  // const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [currentView, setCurrentView] = useState<PanelView>('main');
  const [showQrCode, setShowQrCode] = useState(false);

  // ✅ 用于记住关闭前的分享范围，重新开启时恢复
  const [lastShareScope, setLastShareScope] = useState<ShareScope>('space_all');

  const shareScopeMap: Record<ShareScope, string> = {
    space_all: '空间所有成员可访问',
    public_all: '所有人可见',
  };

  const scopeDescMap: Record<ShareScope, string> = {
    space_all: '空间内的所有成员都可以查看此文档',
    public_all: '任何人通过链接都可以访问此文档',
  };

  // ✅ 获取当前状态的描述文案
  const getStatusDescription = () => {
    if (!isPublicShare) return '仅协作者可访问此文档';
    return shareScopeMap[shareScope];
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareLink);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error('复制失败', err);
    }
  };

  const validatePassword = () => {
    if (passwordValue.length < 6) {
      setPasswordError('密码长度不能少于6位');
      return false;
    }
    // if (passwordValue !== confirmPassword) {
    //   setPasswordError('两次输入的密码不一致');
    //   return false;
    // }
    setPasswordError('');
    return true;
  };

  const handleSavePassword = async () => {
    if (!validatePassword()) return;
    if (!documentId) {
      toast.error('文档信息缺失，无法设置密码');
      return;
    }

    try {
      const token = window.localStorage.getItem('token');
      const res = await fetch(`/api/documents/${documentId}/share/password`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ password: passwordValue }),
      });

      if (!res.ok) {
        throw new Error('request_failed');
      }

      setPasswordStatus('set');
      setCurrentView('main');
      toast.success('密码设置成功');
    } catch {
      toast.error('密码设置失败，请稍后重试');
    }
  };

  const handleClearPassword = async () => {
    if (!documentId) {
      toast.error('文档信息缺失，无法清除密码');
      return;
    }

    try {
      const token = window.localStorage.getItem('token');
      const res = await fetch(`/api/documents/${documentId}/share/password`, {
        method: 'DELETE',
        credentials: 'include',
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      if (!res.ok) {
        throw new Error('request_failed');
      }

      setPasswordValue('');
      // setConfirmPassword('');
      setPasswordStatus('none');
      setPasswordError('');
      setCurrentView('main');
      toast.success('密码已清除');
    } catch {
      toast.error('清除密码失败，请稍后重试');
    }
  };

  const handleSaveShareScope = (newScope: ShareScope) => {
    setShareScope(newScope);
  };

  // ✅ 关闭分享：只切换开关，不修改 shareScope
  const handleClosePublicShare = () => {
    setLastShareScope(shareScope); // 记住当前范围
    setIsPublicShare(false);
    setPasswordStatus('none');
    setPasswordValue('');
    // setConfirmPassword('');
  };

  // ✅ 重新开启：恢复上次的分享范围
  const handleReopenPublicShare = () => {
    setIsPublicShare(true);
    setShareScope(lastShareScope); // 恢复之前的范围
  };

  const handleBackToMain = () => {
    setCurrentView('main');
    setPasswordError('');
  };

  // 主视图
  const renderMainView = () => (
    <>
      {/* 头部状态栏 */}
      <div className="px-5 py-4 bg-gradient-to-b from-muted/40 via-muted/20 to-transparent border-b border-border/60">
        <div className="flex items-center gap-3.5">
          <div
            className={cn(
              'w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-all shadow-sm',
              isPublicShare
                ? 'bg-gradient-to-br from-emerald-400/20 to-emerald-600/20 text-emerald-600 dark:text-emerald-500 ring-1 ring-emerald-500/20'
                : 'bg-muted/60 text-muted-foreground ring-1 ring-border/50',
            )}
          >
            <Globe className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <h3 className="text-sm font-semibold tracking-tight">
                {isPublicShare ? '公开分享' : '分享已关闭'}
              </h3>
              {isPublicShare && (
                <Badge
                  variant="secondary"
                  className="text-[10px] h-4 px-1.5 rounded-full font-medium bg-emerald-500/10 text-emerald-700 dark:text-emerald-500 border-emerald-500/20"
                >
                  已开启
                </Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground/90">{getStatusDescription()}</p>
          </div>
        </div>
      </div>

      {/* 主内容区 */}
      {isPublicShare ? (
        <div className="px-5 py-5 space-y-5">
          {/* 分享链接区域 */}
          <div className="space-y-2.5">
            <Label className="text-xs font-medium flex items-center gap-1.5 text-foreground/80">
              <Link2 className="w-3.5 h-3.5" />
              分享链接
            </Label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Input
                  value={shareLink}
                  readOnly
                  className="pr-20 bg-muted/40 hover:bg-muted/60 transition-all font-mono text-xs h-9 border-muted-foreground/20 focus-visible:ring-primary/30"
                />
                <div className="absolute right-1 top-1/2 -translate-y-1/2 flex gap-0.5">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7 text-muted-foreground hover:text-foreground hover:bg-background/80"
                    onClick={handleCopyLink}
                    title="复制链接"
                  >
                    {isCopied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7 text-muted-foreground hover:text-foreground hover:bg-background/80"
                    onClick={() => setShowQrCode(!showQrCode)}
                    title="显示二维码"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            </div>

            {/* 二维码显示区域 */}
            {showQrCode && (
              <div className="p-4 bg-gradient-to-br from-muted/30 to-muted/10 rounded-lg border border-border/60 mt-2 animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="flex items-center gap-4">
                  <div className="w-24 h-24 bg-white rounded-lg border-2 border-border/40 flex items-center justify-center shrink-0 shadow-sm">
                    <QrCode className="w-12 h-12 text-slate-200" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-semibold">手机扫码访问</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      使用微信、浏览器或其他扫码工具
                      <br />
                      扫描二维码即可快速访问文档
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <Separator className="bg-border/60" />

          {/* 设置选项列表 */}
          <div className="space-y-2.5">
            <Label className="text-xs font-medium text-foreground/80 px-0 block">分享设置</Label>

            <div className="space-y-1">
              {/* 分享范围 */}
              <button
                onClick={() => setCurrentView('scope')}
                className="w-full h-12 flex items-center justify-between px-3 hover:bg-accent/60 rounded-lg transition-all group border border-transparent hover:border-border/40"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-muted/60 flex items-center justify-center shrink-0 group-hover:bg-background/80 transition-all">
                    <Settings className="w-4 h-4 text-muted-foreground group-hover:text-foreground" />
                  </div>
                  <span className="text-sm font-medium">分享范围</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground group-hover:text-foreground/70 transition-colors">
                    {shareScopeMap[shareScope]}
                  </span>
                  <ChevronRight className="w-4 h-4 text-muted-foreground/50 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </button>

              {/* 密码访问 */}
              <button
                onClick={() => setCurrentView('password')}
                className="w-full h-12 flex items-center justify-between px-3 hover:bg-accent/60 rounded-lg transition-all group border border-transparent hover:border-border/40"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-muted/60 flex items-center justify-center shrink-0 group-hover:bg-background/80 transition-all">
                    <Lock className="w-4 h-4 text-muted-foreground group-hover:text-foreground" />
                  </div>
                  <span className="text-sm font-medium">密码访问</span>
                </div>
                <div className="flex items-center gap-2">
                  {passwordStatus === 'set' ? (
                    <Badge
                      variant="outline"
                      className="text-[10px] h-5 px-2 rounded-full border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30"
                    >
                      已开启
                    </Badge>
                  ) : (
                    <span className="text-xs text-muted-foreground group-hover:text-foreground/70 transition-colors">
                      未设置
                    </span>
                  )}
                  <ChevronRight className="w-4 h-4 text-muted-foreground/50 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </button>
            </div>
          </div>
        </div>
      ) : (
        // 关闭分享状态
        <div className="px-8 py-14 text-center">
          <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-gradient-to-br from-muted/40 to-muted/20 flex items-center justify-center ring-1 ring-border/40">
            <Globe className="w-8 h-8 text-muted-foreground/60" />
          </div>
          <h3 className="text-sm font-semibold mb-1.5">公开分享已关闭</h3>
          <p className="text-xs text-muted-foreground/90 mb-6 max-w-[280px] mx-auto leading-relaxed">
            该文档仅协作者可访问
            <br />
            此前生成的分享链接已失效
          </p>
          <Button size="sm" onClick={handleReopenPublicShare} className="h-9 px-6 shadow-sm">
            <Globe className="w-4 h-4 mr-1.5" />
            重新开启公开分享
          </Button>
        </div>
      )}

      {/* 底部操作区 */}
      {isPublicShare && (
        <>
          <Separator className="bg-border/60" />
          <div className="px-5 py-3 bg-muted/20">
            <Dialog>
              <DialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full h-8 text-xs text-destructive bg-destructive/10 hover:bg-destructive/15 transition-all font-medium"
                >
                  关闭公开分享
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[400px]">
                <DialogHeader>
                  <DialogTitle className="text-base">确认关闭公开分享？</DialogTitle>
                  <DialogDescription className="pt-2 text-sm leading-relaxed">
                    关闭后该文档将仅协作者可访问，已分享的链接将失效。此操作可以随时撤销。
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter className="gap-2 sm:gap-2 mt-4">
                  <DialogClose asChild>
                    <Button type="button" variant="outline" size="sm" className="h-9">
                      取消
                    </Button>
                  </DialogClose>
                  <DialogClose asChild>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="h-9"
                      onClick={handleClosePublicShare}
                    >
                      确认关闭
                    </Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </>
      )}
    </>
  );

  // 分享范围设置视图
  const renderScopeView = () => (
    <>
      <div className="px-5 py-3.5 border-b flex items-center gap-3 bg-muted/20">
        <Button
          size="icon"
          variant="ghost"
          onClick={handleBackToMain}
          className="h-8 w-8 -ml-1.5 text-muted-foreground hover:text-foreground hover:bg-background/80"
        >
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold">设置分享范围</h3>
          <p className="text-[11px] text-muted-foreground/80">选择谁可以访问这个文档</p>
        </div>
      </div>

      <div className="px-5 py-5">
        <RadioGroup
          value={shareScope}
          onValueChange={(value) => handleSaveShareScope(value as ShareScope)}
          className="space-y-2.5"
        >
          {(Object.keys(shareScopeMap) as ShareScope[]).map((key) => (
            <Label
              key={key}
              htmlFor={key}
              className={cn(
                'flex items-start gap-3.5 p-4 rounded-xl border-2 cursor-pointer transition-all hover:shadow-sm',
                shareScope === key
                  ? 'border-primary/60 bg-primary/5 shadow-sm ring-1 ring-primary/10'
                  : 'border-border/50 bg-muted/20 hover:bg-accent/40 hover:border-border',
              )}
            >
              <RadioGroupItem value={key} id={key} className="mt-0.5" />
              <div className="flex-1 space-y-1 min-w-0">
                <div className="text-sm font-medium flex items-center gap-2">
                  {shareScopeMap[key]}
                  {shareScope === key && <Check className="w-4 h-4 text-primary shrink-0" />}
                </div>
                <div className="text-xs text-muted-foreground/90 leading-relaxed">
                  {scopeDescMap[key]}
                </div>
              </div>
            </Label>
          ))}
        </RadioGroup>
      </div>

      <div className="px-5 pb-5">
        <Button className="w-full h-9 text-sm shadow-sm" onClick={handleBackToMain}>
          完成设置
        </Button>
      </div>
    </>
  );

  // 密码设置视图
  const renderPasswordView = () => (
    <>
      <div className="px-5 py-3.5 border-b flex items-center gap-3 bg-muted/20">
        <Button
          size="icon"
          variant="ghost"
          onClick={handleBackToMain}
          className="h-8 w-8 -ml-1.5 text-muted-foreground hover:text-foreground hover:bg-background/80"
        >
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold">
            {passwordStatus === 'none' ? '设置访问密码' : '修改访问密码'}
          </h3>
          <p className="text-[11px] text-muted-foreground/80">设置密码后访问者需要验证</p>
        </div>
      </div>

      <div className="px-5 py-5 space-y-5">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="password" className="text-xs font-medium text-foreground/80">
              访问密码
            </Label>
            <Input
              id="password"
              type="password"
              value={passwordValue}
              onChange={(e) => {
                setPasswordValue(e.target.value);
                setPasswordError('');
              }}
              placeholder="请输入至少6位密码"
              className="h-9 text-sm bg-muted/40 border-muted-foreground/20 focus-visible:ring-primary/30"
            />
          </div>
          {/* <div className="space-y-2">
            <Label htmlFor="confirm-password" className="text-xs font-medium text-foreground/80">
              确认密码
            </Label>
            <Input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setPasswordError('');
              }}
              placeholder="请再次输入密码"
              className="h-9 text-sm bg-muted/40 border-muted-foreground/20 focus-visible:ring-primary/30"
            />
          </div> */}
          {passwordError && (
            <div className="flex items-center gap-2 text-xs text-destructive bg-destructive/10 px-3 py-2.5 rounded-lg border border-destructive/20">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{passwordError}</span>
            </div>
          )}
        </div>

        <div className="bg-gradient-to-br from-blue-50/80 to-blue-100/40 dark:from-blue-950/30 dark:to-blue-900/20 border border-blue-200/60 dark:border-blue-800/40 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <Lock className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
            <div className="text-xs text-muted-foreground/90 space-y-1 leading-relaxed">
              <p>• 密码长度至少6位，建议使用字母和数字组合</p>
              <p>• 设置后，任何人访问该文档都需要输入密码</p>
              <p>• 您可以随时修改或清除密码</p>
            </div>
          </div>
        </div>

        <div className="flex gap-3 pt-1">
          {passwordStatus === 'set' && (
            <Button
              variant="outline"
              size="sm"
              className="flex-1 h-9 text-sm border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive hover:border-destructive/50"
              onClick={handleClearPassword}
            >
              清除密码
            </Button>
          )}
          <Button className="flex-1 h-9 text-sm shadow-sm" onClick={handleSavePassword}>
            {passwordStatus === 'none' ? '保存密码' : '更新密码'}
          </Button>
        </div>
      </div>
    </>
  );

  return (
    <div className="relative w-full bg-card/95 text-card-foreground rounded-xl overflow-hidden backdrop-blur-xl transition-all duration-300">
      {/* 装饰背景 */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-20 -right-20 h-48 w-48 rounded-full bg-emerald-400/8 blur-3xl" />
        <div className="absolute -bottom-16 -left-12 h-48 w-48 rounded-full bg-blue-400/8 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.5),transparent_60%)] dark:bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.04),transparent_60%)]" />
      </div>
      {/* 内容区 */}
      <div className="relative">
        {currentView === 'main' && renderMainView()}
        {currentView === 'scope' && renderScopeView()}
        {currentView === 'password' && renderPasswordView()}
      </div>
    </div>
  );
}

export default SharePanel;
