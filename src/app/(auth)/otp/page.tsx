'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuthStore } from '@/store/useAuthStore';
import api from '@/lib/api';
import { toast } from 'sonner';
import { Loader2, Key } from 'lucide-react';
import { Role } from '@/types';

const otpSchema = z.object({
  otp: z.string().min(6, 'OTP must be 6 digits').max(6),
});

function OTPContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mobile = searchParams.get('mobile');
  const login = useAuthStore((state) => state.login);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof otpSchema>>({
    resolver: zodResolver(otpSchema),
    defaultValues: {
      otp: '',
    },
  });

  async function onSubmit(values: z.infer<typeof otpSchema>) {
    setIsLoading(true);
    try {
      const response = await api.post('/auth/verify', { phoneNumber: mobile, otp: values.otp });
      const { access_token, user } = response.data;
      
      const mappedUser = {
        ...user,
        name: user.fullName || user.name,
        mobile: user.phoneNumber || user.mobile,
      };
      
      login(mappedUser, access_token);
      toast.success(`Welcome back, ${mappedUser.name}!`);
      
      // Redirect based on role
      const roleRoutes: Record<Role, string> = {
        CITIZEN: '/citizen',
        ADMIN: '/admin',
        OFFICER: '/officer',
        DEPARTMENT_HEAD: '/officer',
        SUPER_ADMIN: '/super-admin',
        SUPPORT: '/support',
        AUDITOR: '/auditor',
      };
      router.push(roleRoutes[mappedUser.role as Role] || '/citizen');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Invalid OTP. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-4">
            <div className="bg-primary text-primary-foreground p-3 rounded-xl">
              <Key className="w-8 h-8" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">Verify OTP</CardTitle>
          <CardDescription>
            Enter the 6-digit code sent to {mobile}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="otp"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>One-Time Password</FormLabel>
                    <FormControl>
                      <Input placeholder="XXXXXX" {...field} className="text-center text-2xl tracking-widest" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Verify & Login
              </Button>
            </form>
          </Form>
        </CardContent>
        <CardFooter className="flex flex-col items-center gap-2">
          <div className="text-sm text-muted-foreground">
            Didn&apos;t receive code? <Button variant="link" className="p-0 h-auto">Resend OTP</Button>
          </div>
          <Button variant="ghost" size="sm" onClick={() => router.back()}>
            Change Mobile Number
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

export default function OTPPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <OTPContent />
    </Suspense>
  );
}
