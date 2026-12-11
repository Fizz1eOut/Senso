<script setup lang="ts">
  import { ref, computed } from 'vue';
  import AuthForm from '~/components/content/auth/AuthForm.vue';
  import AuthSwitch from '~/components/content/auth/AuthSwitch.vue';
  import AppButton from '~/components/base/AppButton.vue';
  import AppIcon from '~/components/base/AppIcon.vue';
  import AppInput from '~/components/inputs/AppInput.vue';
  import { useAuthStore } from '~/stores/authStore';
  import { useForm, useField } from 'vee-validate';
  import * as yup from 'yup';

  export interface SignUpFormValues {
    username: string;
    email: string;
    password: string;
    confirmPassword: string;
  }

  const emit = defineEmits<{
    signin: [];
    success: [];
  }>();

  const validationSchema = yup.object({
    username: yup.string()
      .required('Enter your username')
      .min(3, 'Username must be at least 3 characters')
      .max(10, 'Username must be no more than 10 characters'),
    email: yup.string()
      .required('Enter your email')
      .email('Invalid email format'),
    password: yup.string()
      .required('Enter your password')
      .min(6, 'At least 6 characters'),
    confirmPassword: yup
      .string()
      .oneOf([yup.ref('password')], 'Passwords must match')
      .required('Confirm your password'),
  });

  const authStore = useAuthStore();

  const signupError = ref<string | null>(null);

  const { handleSubmit, isSubmitting } = useForm<SignUpFormValues>({
    validationSchema
  });

  const { value: username, errorMessage: usernameError } = useField<string>('username', undefined, { initialValue: '' });
  const { value: email, errorMessage: emailError } = useField<string>('email', undefined, { initialValue: '' });
  const { value: password, errorMessage: passwordError } = useField<string>('password', undefined, { initialValue: '' });
  const { value: confirmPassword, errorMessage: confirmPasswordError } = useField<string>('confirmPassword', undefined, { initialValue: '' });

  const hasError = computed(() =>  
    !!usernameError.value ||
    !!emailError.value || 
    !!passwordError.value || 
    !!confirmPasswordError.value
  );

  const onSubmit = handleSubmit(async (values) => {
    signupError.value = null;

    const result = await authStore.signUp(values.email, values.password, values.username);

    if (!result.success) {
      signupError.value = result.error;
      return;
    }

    emit('success');
  });

  const showPassword  = ref(false);
  const showConfirmPassword  =  ref(false);
  const togglePasswordVisibility = (field: 'password' | 'confirmPassword') => {
    if (field === 'password') {
      showPassword.value = !showPassword.value;
    } else {
      showConfirmPassword.value = !showConfirmPassword.value;
    }
  };
</script>

<template>
  <auth-form @submit="onSubmit">
    <div class="auth-content">
      <div class="auth-content__field">
        <app-input 
          v-model="username" 
          placeholder="Username"
          autocomplete="nickname"
          name="nickname"
          :class="{ 'has-error': usernameError }"
        >
          <template #icon-before>
            <app-icon 
              name="user"
              size="var(--fs-md)" 
              color="var(--text-muted)"
            />
          </template>
        </app-input>
        <span class="error-message">{{ usernameError }}</span>
      </div> 

      <div class="auth-content__field">
        <app-input 
          v-model="email" 
          placeholder="Email"
          type="email"
          autocomplete="username"
          name="email"
          :class="{ 'has-error': emailError }"
        >
          <template #icon-before>
            <app-icon 
              name="email"
              size="var(--fs-md)" 
              color="var(--text-muted)"
            />
          </template>
        </app-input>
        <span class="error-message">{{ emailError }}</span>
      </div>

      <div class="auth-content__field">
        <app-input 
          v-model="password" 
          placeholder="Password" 
          :type="showPassword ? 'text' : 'password'"
          autocomplete="new-password"
          name="password"
          :class="{ 'has-error': passwordError }"
        >
          <template #icon-before>
            <app-icon 
              name="lock"
              size="var(--fs-md)" 
              color="var(--text-muted)" 
            />
          </template>
        </app-input>

        <app-button 
          type="button"
          autocomplete="new-password"
          name="confirmPassword"
          class="toggle-password" 
          @click="togglePasswordVisibility('password')"
        >
          <app-icon 
            :name="showPassword ? 'eye-off' : 'eye'" 
            size="var(--fs-xl)" 
            color="var(--text-muted)" 
          />
        </app-button>
        <span class="error-message">{{ passwordError }}</span>
      </div> 

      <div class="auth-content__field">
        <app-input 
          v-model="confirmPassword" 
          placeholder="Confirm password" 
          :type="showConfirmPassword  ? 'text' : 'password'"
          :class="{ 'has-error': confirmPasswordError }"
        >
          <template #icon-before>
            <app-icon 
              name="lock"
              size="var(--fs-md)" 
              color="var(--text-muted)" 
            />
          </template>
        </app-input>

        <app-button 
          type="button"
          class="toggle-password" 
          @click="togglePasswordVisibility('confirmPassword')"
        >
          <app-icon 
            :name="showConfirmPassword ? 'eye-off' : 'eye'" 
            size="var(--fs-xl)" 
            color="var(--text-muted)" 
          />
        </app-button>
        <span class="error-message">{{ confirmPasswordError }}</span>
      </div>
    </div>

    <app-button
      type="submit"
      :primary="!hasError"
      :disabled="hasError || isSubmitting"
      class="auth-button"
    >
      Create account
    </app-button>

    <p v-if="signupError" class="error-message">{{ signupError }}</p>

    <auth-switch
      text="Already have an account?"
      action="Sign in"
      @click="emit('signin')"
    />
  </auth-form>
</template>

<style scoped>
  .auth-content > *:not(:last-child) {
    margin-bottom: var(--space-sm);
  }
  .auth-content__field {
    position: relative;
  }
  .auth-button {
    margin-top: var(--space-sm);
  }
  .toggle-password {
    position: absolute;
    right: 10px;
    top: 6px;
    width: 20px;
    height: 20px;
    background: none;
    border: none;
    cursor: pointer;
    font-size: 18px;
  }
  .has-error :deep(.input) {
    border: 1px solid var(--danger);
    border-radius: var(--radius-sm);
    box-shadow: none;
  }
  .error-message {
    color: var(--danger);
    font-size: 12px;
  }
</style>
