import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Login({ status, canResetPassword }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();

        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <GuestLayout>
            <Head title="تسجيل الدخول" />

            <div dir="rtl" className="text-right">
                <div className="mb-5 text-center">
                    <h1 className="text-xl font-bold text-[#1B5E4B]">تسجيل الدخول إلى منصة مِدراك</h1>
                    <p className="mt-1 text-xs text-gray-500">
                        يمكن للمدير، الوكيل، الموجه، المعلم، الإداري، والطالب الدخول عبر البريد الإلكتروني أو رقم الهوية
                    </p>
                </div>

                {status && (
                    <div className="mb-4 rounded-lg bg-emerald-50 p-3 text-sm font-medium text-emerald-700">
                        {status}
                    </div>
                )}

                <form onSubmit={submit}>
                    <div>
                        <InputLabel htmlFor="email" value="البريد الإلكتروني أو رقم الهوية" />

                        <TextInput
                            id="email"
                            type="text"
                            name="email"
                            value={data.email}
                            placeholder="example@school.sa أو 10xxxxxxxx"
                            className="mt-1 block w-full text-right"
                            autoComplete="username"
                            isFocused={true}
                            onChange={(e) => setData('email', e.target.value)}
                        />

                        <InputError message={errors.email} className="mt-2" />
                    </div>

                    <div className="mt-4">
                        <InputLabel htmlFor="password" value="كلمة المرور" />

                        <TextInput
                            id="password"
                            type="password"
                            name="password"
                            value={data.password}
                            className="mt-1 block w-full text-right"
                            autoComplete="current-password"
                            onChange={(e) => setData('password', e.target.value)}
                        />

                        <InputError message={errors.password} className="mt-2" />
                    </div>

                    <div className="mt-4 block">
                        <label className="flex items-center gap-2">
                            <Checkbox
                                name="remember"
                                checked={data.remember}
                                onChange={(e) => setData('remember', e.target.checked)}
                            />
                            <span className="text-sm text-gray-600">تذكرني على هذا الجهاز</span>
                        </label>
                    </div>

                    <div className="mt-5 flex items-center justify-between">
                        {canResetPassword ? (
                            <Link
                                href={route('password.request')}
                                className="rounded-md text-xs text-gray-600 underline hover:text-[#1B5E4B]"
                            >
                                نسيت كلمة المرور؟
                            </Link>
                        ) : (
                            <span />
                        )}

                        <PrimaryButton
                            className="bg-[#1B5E4B] hover:bg-[#154A3B]"
                            disabled={processing}
                        >
                            دخول
                        </PrimaryButton>
                    </div>
                </form>
            </div>
        </GuestLayout>
    );
}
