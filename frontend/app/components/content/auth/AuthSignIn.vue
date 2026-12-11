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

  export interface LoginFormValues {
    email: string;
    password: string;
  }

  const emit = defineEmits<{
    signup: [];
    success: [];
  }>();

  const validationSchema = yup.object({
    email: yup.string()
      .required('Enter your email')
      .email('Invalid email format'),
    password: yup.string().required('Enter your password').min(6, 'At least 6 characters'),
  });

  const authStore = useAuthStore();
  const serverError = ref('');
  const loading = ref(false);

  const { handleSubmit } = useForm<LoginFormValues>({ 
    validationSchema 
  });

  const { value: email, errorMessage: emailError } = useField<string>('email', undefined, { initialValue: '' });
  const { value: password, errorMessage: passwordError } = useField<string>('password', undefined, { initialValue: '' });

  const hasError = computed(() => !!emailError.value || !!passwordError.value);

  const onSubmit = handleSubmit(async (values) => {
    serverError.value = '';
    const result = await authStore.signIn(values.email, values.password);

    if (!result.success) {
      serverError.value = result.error;
      return;
    }
    emit('success');
  });

  const showPassword  = ref(false);
  const togglePasswordVisibility = () => {
    showPassword.value = !showPassword.value;
  };
</script>

<template>
  <auth-form @submit="onSubmit">
    <div class="auth-content">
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
          class="toggle-password" 
          @click="togglePasswordVisibility"
        >
          <app-icon 
            :name="showPassword ? 'eye-off' : 'eye'" 
            size="var(--fs-xl)" 
            color="var(--text-muted)" 
          />
        </app-button>
        <span class="error-message">{{ passwordError }}</span>
      </div> 
    </div>

    <app-button
      type="submit"
      :primary="!hasError"
      :disabled="hasError || loading"
      class="auth-button"
    >
      Sign in
    </app-button>

    <auth-switch
      text="New to Senso?"
      action="Create account"
      @click="emit('signup')"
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
