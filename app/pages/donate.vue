<script setup lang="ts">
useHead({ title: "Donate | WeepingDogel" });
</script>
<template>
  <main class="wrap text-center py-16">
    <h1 class="heading">Donate</h1>
    <p class="my-6">Scan the QR code below to support me. Thank you!</p>
    <section class="card card-border bg-base-200 max-w-sm mx-auto">
      <div class="card-body items-center gap-5">
        <h2 class="card-title">WeChat Pay</h2>
        <img
          draggable="false"
          class="select-none rounded-xl w-full"
          src="/donate/weixin.jpg"
          alt="WeChat Pay QR code"
        />
        <p>Scan in WeChat: <strong>Me → Pay → Scan</strong>.</p>
      </div>
    </section>
  </main>
</template>
