const worth = 700, held = 3

const through = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer())

export const createSnapshots = (store, open) => {
  let writing = Promise.resolve()
  const later = (work) => writing = writing.then(work).catch((error) => console.warn('The game state was not kept:', error.message))
  return {
    keep(run) {
      if (!(run.spent >= worth)) return
      run.spent = 0
      const last = run.commands.at(-1), id = run.id, count = run.commands.length, image = run.engine.image()
      later(async () => {
        await store.put('files', `state:${id}`, { count, last, data: await through(image, new CompressionStream('gzip')) })
        const ids = [id, ...(await store.get('files', 'states') ?? []).filter((other) => other !== id)]
        for (const old of ids.slice(held)) await store.del('files', `state:${old}`)
        await store.put('files', 'states', ids.slice(0, held))
      })
    },
    async restore(run) {
      await writing
      const row = await store.get('files', `state:${run.id}`)
      if (!row || run.commands[row.count - 1] !== row.last) return null
      try {
        const engine = await open()
        engine.restore((await through(row.data, new DecompressionStream('gzip'))).buffer)
        const state = JSON.parse(await engine.line('full')), words = row.last.split(' ')
        if (state.turn !== +words.at(-4) || state.hash !== words.at(-3)) return null
        return { engine, count: row.count }
      } catch (error) {
        console.warn('The kept game state could not be read:', error.message)
        return null
      }
    },
    drop: (id) => later(() => store.del('files', `state:${id}`)),
  }
}
